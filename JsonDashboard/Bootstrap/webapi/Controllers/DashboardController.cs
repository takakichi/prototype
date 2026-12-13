using System;
using System.Collections.Generic;
using System.Web.Http;
using DashboardApi.Models;

namespace DashboardApi.Controllers
{
    [RoutePrefix("api/v1")]
    public class DashboardController : ApiController
    {
        /// <summary>
        /// GET /api/v1/sales : 売上実績・見込みデータ返却
        /// </summary>
        [HttpGet]
        [Route("sales")]
        public IHttpActionResult GetSales()
        {
            string currentYm = DateTime.Today.ToString("yyyy-MM");

            // TODO: 実運用時は SQL Server 等から取得したレコードに置き換え
            var rawRows = new List<(string Ym, string Dept, decimal Amount, string Note)>
            {
                ("2025-04", "第一営業部", 1320m, "新年度スタート"),
                ("2025-05", "第一営業部", 1480m, ""),
                ("2025-06", "第一営業部", 1620m, "大型案件計上"),
                ("2025-07", "第一営業部", 1290m, ""),
                ("2025-08", "第一営業部", 1100m, ""),
                ("2025-09", "第一営業部", 2050m, "上期目標達成"),
                ("2025-10", "第一営業部", 1550m, ""),
                ("2025-11", "第一営業部", 1600m, "見込み値"),
                ("2025-12", "第一営業部", 2100m, "見込み値"),
                ("2026-01", "第一営業部", 1280m, "見込み値"),
                ("2026-02", "第一営業部", 1490m, "見込み値"),
                ("2026-03", "第一営業部", 2650m, "年度末見込み")
            };

            var records = new List<SalesRecordDto>();
            foreach (var row in rawRows)
            {
                records.Add(new SalesRecordDto
                {
                    Ym = row.Ym,
                    IsActual = string.CompareOrdinal(row.Ym, currentYm) <= 0,
                    Department = row.Dept,
                    Amount = row.Amount,
                    Note = row.Note
                });
            }

            var response = new DashboardResponseDto<SalesRecordDto>
            {
                Meta = new DashboardMetaDto
                {
                    Title = "売上実績データ",
                    Description = "基幹販売管理API（/api/v1/sales）から取得した月次売上実績および見込み",
                    Endpoint = "API: /api/v1/sales",
                    Unit = "万円",
                    Columns = new List<DashboardColumnDto>
                    {
                        new DashboardColumnDto { Key = "ym", Label = "対象年月" },
                        new DashboardColumnDto { Key = "isActual", Label = "データ区分", IsActualBadge = true },
                        new DashboardColumnDto { Key = "department", Label = "部門" },
                        new DashboardColumnDto { Key = "amount", Label = "単月売上（万円）", IsNumeric = true },
                        new DashboardColumnDto { Key = "cumulative", Label = "年度累計（万円）", IsNumeric = true },
                        new DashboardColumnDto { Key = "note", Label = "備考" }
                    }
                },
                Records = records
            };

            return Ok(response);
        }

        /// <summary>
        /// GET /api/v1/orders : 受注件数データ返却
        /// </summary>
        [HttpGet]
        [Route("orders")]
        public IHttpActionResult GetOrders()
        {
            string currentYm = DateTime.Today.ToString("yyyy-MM");

            var rawRows = new List<(string Ym, string Category, int Amount, string Status)>
            {
                ("2025-04", "Web受注", 94,  "確定"),
                ("2025-05", "Web受注", 102, "確定"),
                ("2025-06", "Web受注", 118, "確定"),
                ("2025-07", "Web受注", 108, "確定"),
                ("2025-08", "Web受注", 90,  "確定"),
                ("2025-09", "Web受注", 145, "確定"),
                ("2025-10", "Web受注", 120, "確定"),
                ("2025-11", "Web受注", 125, "予測"),
                ("2025-12", "Web受注", 152, "予測")
            };

            var records = new List<OrderRecordDto>();
            foreach (var row in rawRows)
            {
                records.Add(new OrderRecordDto
                {
                    Ym = row.Ym,
                    IsActual = string.CompareOrdinal(row.Ym, currentYm) <= 0,
                    Category = row.Category,
                    Amount = row.Amount,
                    Status = row.Status
                });
            }

            var response = new DashboardResponseDto<OrderRecordDto>
            {
                Meta = new DashboardMetaDto
                {
                    Title = "受注件数データ",
                    Description = "受注管理API（/api/v1/orders）から取得した月別受注件数",
                    Endpoint = "API: /api/v1/orders",
                    Unit = "件",
                    Columns = new List<DashboardColumnDto>
                    {
                        new DashboardColumnDto { Key = "ym", Label = "計上月" },
                        new DashboardColumnDto { Key = "isActual", Label = "データ区分", IsActualBadge = true },
                        new DashboardColumnDto { Key = "category", Label = "区分" },
                        new DashboardColumnDto { Key = "amount", Label = "単月件数（件）", IsNumeric = true },
                        new DashboardColumnDto { Key = "cumulative", Label = "年度累計（件）", IsNumeric = true },
                        new DashboardColumnDto { Key = "status", Label = "確定ステータス" }
                    }
                },
                Records = records
            };

            return Ok(response);
        }
    }
}
