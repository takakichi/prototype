using System.Collections.Generic;

namespace DashboardApi.Models
{
    /// <summary>
    /// A案：ダッシュボード可視化WebAPI 共通レスポンスDTO
    /// </summary>
    public class DashboardResponseDto<TRecord>
    {
        public DashboardMetaDto Meta { get; set; }
        public List<TRecord> Records { get; set; }
    }

    public class DashboardMetaDto
    {
        public string Title { get; set; }
        public string Description { get; set; }
        public string Endpoint { get; set; }
        public string Unit { get; set; }
        public List<DashboardColumnDto> Columns { get; set; }
    }

    public class DashboardColumnDto
    {
        public string Key { get; set; }
        public string Label { get; set; }
        public bool IsNumeric { get; set; }
        public bool IsActualBadge { get; set; }
    }

    public class SalesRecordDto
    {
        public string Ym { get; set; }          // "YYYY-MM"
        public bool IsActual { get; set; }      // true: 実績, false: 未来見込み
        public string Department { get; set; }
        public decimal Amount { get; set; }
        public string Note { get; set; }
    }

    public class OrderRecordDto
    {
        public string Ym { get; set; }
        public bool IsActual { get; set; }
        public string Category { get; set; }
        public int Amount { get; set; }
        public string Status { get; set; }
    }

    public class OvertimeRecordDto
    {
        public string Ym { get; set; }
        public bool IsActual { get; set; }
        public string Team { get; set; }
        public decimal Amount { get; set; }
        public string Alert { get; set; }
    }
}
