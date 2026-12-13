using System.Web.Http;
using System.Web.Http.Cors;
using Newtonsoft.Json.Serialization;

namespace DashboardApi
{
    public static class WebApiConfig
    {
        public static void Register(HttpConfiguration config)
        {
            // 同一IISサイト配下以外（別ポート等）から開発・検証する場合のCORS許可設定
            // 本番で同一オリジン配信する場合は不要、または対象オリジンに限定してください
            var cors = new EnableCorsAttribute("http://localhost:8080", "*", "*")
            {
                SupportsCredentials = true // Windows統合認証（NTLM/Kerberos）利用時に必要
            };
            config.EnableCors(cors);

            // Web API ルート（属性ルーティング有効化）
            config.MapHttpAttributeRoutes();

            config.Routes.MapHttpRoute(
                name: "DefaultApi",
                routeTemplate: "api/{controller}/{id}",
                defaults: new { id = RouteParameter.Optional }
            );

            // JSONのプロパティ名を自動的に camelCase へ変換（Meta -> meta, IsActual -> isActual）
            var jsonFormatter = config.Formatters.JsonFormatter;
            jsonFormatter.SerializerSettings.ContractResolver = new CamelCasePropertyNamesContractResolver();
            jsonFormatter.SerializerSettings.NullValueHandling = Newtonsoft.Json.NullValueHandling.Include;
        }
    }
}
