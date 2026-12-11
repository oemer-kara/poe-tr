using System.Buffers.Binary;
using System.Text;

namespace PoeTr;

public record StringColumn(string Name, int Offset, bool Array);

/// <summary>One category's translations for one table (see CATEGORIES in tools/build_payload.mjs).</summary>
public record TranslationSet(string Category, Dictionary<string, string> ById, Dictionary<string, string> ByText);

public record TablePlan(string Name, int RowLength, StringColumn[] StringColumns, string[] Columns, int? IdOffset, TranslationSet[] Sets)
{
    /// <summary>The selected categories' translations merged in payload order; a later set wins, as in patch_dat.mjs.</summary>
    public (Dictionary<string, string> ById, Dictionary<string, string> ByText) Merge(ISet<string> categories)
    {
        Dictionary<string, string> byId = [], byText = [];
        foreach (var set in Sets.Where(s => categories.Contains(s.Category)))
        {
            foreach (var (k, v) in set.ById) byId[k] = v;
            foreach (var (k, v) in set.ByText) byText[k] = v;
        }
        return (byId, byText);
    }
}

public record Category(string Id, string Title, string Description, int Count, string Example);

public record FontPlan(string Game, string File, string OriginalSha256);

public record Plan(Category[] Categories, TablePlan[] Tables, FontPlan[] Fonts);

/// <summary>Port of patchDat in tools/patch_dat.mjs; output must stay byte-identical to it (see --verify).</summary>
public static class DatPatcher
{
    static readonly byte[] Magic = [0xBB, 0xBB, 0xBB, 0xBB, 0xBB, 0xBB, 0xBB, 0xBB];

    /// <summary>Row length of a .datc64, found like pathofexile-dat does: first magic aligned to the row count.</summary>
    public static int RowLength(byte[] dat, out int rowCount)
    {
        rowCount = (int)BinaryPrimitives.ReadUInt32LittleEndian(dat);
        var data = dat.AsSpan(4);
        for (int from = 0; ;)
        {
            int idx = data[from..].IndexOf(Magic);
            if (idx < 0) throw new InvalidDataException("variable data section not found");
            idx += from;
            if (rowCount == 0 || idx % rowCount == 0) return rowCount == 0 ? 0 : idx / rowCount;
            from = idx + 1;
        }
    }

    static string ReadString(byte[] vd, int at)
    {
        int end = at;
        while (end + 3 < vd.Length && BinaryPrimitives.ReadUInt32LittleEndian(vd.AsSpan(end)) != 0) end += 2;
        return Encoding.Unicode.GetString(vd, at, end - at);
    }

    /// <summary>Returns the patched table and how many strings were replaced.</summary>
    public static (byte[] Bytes, int Count) Patch(byte[] dat, TablePlan plan, ISet<string> categories)
    {
        var (byId, byText) = plan.Merge(categories);
        int rowLength = RowLength(dat, out int rowCount);
        if (rowLength != plan.RowLength)
            throw new InvalidDataException($"row length {rowLength}, expected {plan.RowLength} (game updated the table layout)");
        int fixedLen = rowLength * rowCount;
        var fixedData = dat.AsSpan(4, fixedLen).ToArray();
        var vd = dat.AsSpan(4 + fixedLen).ToArray();

        string[] ids = null;
        if (plan.IdOffset is int idOffset)
        {
            ids = new string[rowCount];
            for (int row = 0; row < rowCount; row++)
                ids[row] = ReadString(vd, (int)BinaryPrimitives.ReadUInt32LittleEndian(fixedData.AsSpan(row * rowLength + idOffset)));
        }

        var columns = plan.Columns.ToHashSet();
        var appended = new MemoryStream();
        var appendedAt = new Dictionary<string, long>(); // repeats share one copy
        int count = 0;

        void PatchPointer(byte[] buf, int at, string column, int row)
        {
            if (!columns.Contains(column)) return;
            string tr = null;
            if (ids != null) byId.TryGetValue(ids[row], out tr);
            if (tr == null && !byText.TryGetValue(ReadString(vd, (int)BinaryPrimitives.ReadUInt32LittleEndian(buf.AsSpan(at))), out tr)) return;
            count++;
            if (!appendedAt.TryGetValue(tr, out long offset))
            {
                offset = vd.Length + appended.Length;
                appendedAt[tr] = offset;
                appended.Write(Encoding.Unicode.GetBytes(tr));
                appended.Write(new byte[4]);
            }
            BinaryPrimitives.WriteUInt64LittleEndian(buf.AsSpan(at), (ulong)offset);
        }

        foreach (var c in plan.StringColumns)
        {
            for (int row = 0; row < rowCount; row++)
            {
                int at = row * rowLength + c.Offset;
                if (!c.Array)
                {
                    PatchPointer(fixedData, at, c.Name, row);
                    continue;
                }
                int n = (int)BinaryPrimitives.ReadUInt32LittleEndian(fixedData.AsSpan(at));
                int arrAt = (int)BinaryPrimitives.ReadUInt32LittleEndian(fixedData.AsSpan(at + 8));
                for (int i = 0; i < n; i++) PatchPointer(vd, arrAt + i * 8, c.Name, row);
            }
        }

        var result = new byte[4 + fixedData.Length + vd.Length + appended.Length];
        BinaryPrimitives.WriteUInt32LittleEndian(result, (uint)rowCount);
        fixedData.CopyTo(result, 4);
        vd.CopyTo(result, 4 + fixedData.Length);
        appended.ToArray().CopyTo(result, 4 + fixedData.Length + vd.Length);
        return (result, count);
    }
}
