using AttendanceSystem.Helpers.Identity;

using AttendanceSystem.Helpers.Identity.Models;

using Microsoft.AspNetCore.Authentication.JwtBearer;

using Microsoft.IdentityModel.Tokens;

using Microsoft.OpenApi;



namespace AttendanceSystem.Middleware;



public static class AuthenticationExtensions

{

    public static IServiceCollection AddJwtAuthentication(

        this IServiceCollection services,

        IConfiguration configuration)

    {

        var jwtSettings = configuration.GetSection(JwtSettings.SectionName).Get<JwtSettings>()

            ?? new JwtSettings();



        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)

            .AddJwtBearer(options =>

            {

                options.RequireHttpsMetadata = true;

                options.SaveToken = true;

                options.TokenValidationParameters = new TokenValidationParameters

                {

                    ValidateIssuer = true,

                    ValidIssuer = jwtSettings.Issuer,

                    ValidateAudience = true,

                    ValidAudience = jwtSettings.Audience,

                    ValidateLifetime = true,

                    ValidateIssuerSigningKey = true,

                    IssuerSigningKey = JwtSigningKeyProvider.GetSigningKey(jwtSettings),

                    ClockSkew = TimeSpan.FromMinutes(1)

                };

            });



        services.AddAuthorization();



        return services;

    }



    public static IServiceCollection AddSwaggerWithJwtBearer(this IServiceCollection services)

    {

        services.AddSwaggerGen(options =>

        {

            options.SwaggerDoc("v1", new OpenApiInfo

            {

                Title = "Newmark Workforce Intelligence System API",

                Version = "v1",

                Description = "WFIMS REST API with JWT Bearer authentication."

            });



            options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme

            {

                Name = "Authorization",

                Type = SecuritySchemeType.Http,

                Scheme = "Bearer",

                BearerFormat = "JWT",

                In = ParameterLocation.Header,

                Description = "Enter a valid JWT access token. Example: Bearer {token}"

            });



            options.AddSecurityRequirement(document => new OpenApiSecurityRequirement

            {

                [new OpenApiSecuritySchemeReference("Bearer", document)] = []

            });

        });



        return services;

    }

}

