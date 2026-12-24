using AttendanceSystem.Configuration;//contains extension methods for service registration
using AttendanceSystem.Data;
using AttendanceSystem.Middleware;// contains cudsom middleware such as exception handling 
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddJsonFile("appsettings.Local.json", optional: true, reloadOnChange: true);

var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(port))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

builder.Services.AddControllers();//registers controllers with DI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerWithJwtBearer();//custom extension method 
builder.Services.AddMemoryCache();

builder.Services.AddApplicationServices();//registers services from application layer 
builder.Services.AddInfrastructureServices(builder.Configuration);
builder.Services.AddJwtAuthentication(builder.Configuration);

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy.WithOrigins(builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? []) // Read allowed frontend URLs from configuration.
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

var app = builder.Build();

await PostgresBootstrap.EnsureReadyAsync(app.Services, builder.Configuration);
await WarmUpDatabaseAsync(app.Services);
await DemoAccountPasswordSync.SyncIfLocalDatabaseAsync(app.Services, builder.Configuration);

app.UseMiddleware<ExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

if (!string.Equals(Environment.GetEnvironmentVariable("RENDER"), "true", StringComparison.OrdinalIgnoreCase))
{
    app.UseHttpsRedirection();
}
app.UseCors("Frontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();

static async Task WarmUpDatabaseAsync(IServiceProvider services)
{
    try
    {
        await using var scope = services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        _ = await db.Users.AsNoTracking().Select(u => u.Id).Take(1).FirstOrDefaultAsync();
    }
    catch
    {
        // Database may be unavailable during startup; login will surface errors.
    }
}
