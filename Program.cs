// Servidor de desenvolvimento: entrega a pasta do projeto como está, sem etapa de build.
var app = WebApplication.CreateBuilder(new WebApplicationOptions { Args = args, WebRootPath = "." }).Build();

app.UseDefaultFiles();
app.UseStaticFiles(new StaticFileOptions
{
    // Assim basta recarregar a página para ver o que mudou.
    OnPrepareResponse = c => c.Context.Response.Headers.CacheControl = "no-cache",
});

app.Run();
