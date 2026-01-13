using Application.Configurations;
using Application.Services.AI;
using Application.Services.VideoAnalysis;
using Domain.Common.Constants;
using Microsoft.AspNetCore.Mvc.Infrastructure;
using Microsoft.AspNetCore.Mvc.Routing;
using Microsoft.AspNetCore.Server.Kestrel.Core;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.OpenApi.Models;
using System.Reflection;
using System.Text.Json.Serialization;

namespace Configurations;

public static class ConfigureServices
{
    public static IServiceCollection AddStartupServices(this IServiceCollection services, IConfiguration configuration)
    {
        //~ Add logging services
        services.AddLogging();


        //~ Add infrastructure services from a custom method
        services.AddInfrastructureServices(configuration);

        //~ Add controller services and configure JSON options
        services.AddControllers().AddJsonOptions(options =>
        {
            options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
            var enumConverter = new JsonStringEnumConverter();
            options.JsonSerializerOptions.Converters.Add(enumConverter);
        });

        services.ConfigureHttpJsonOptions(options => options.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));

        //~ Add authorization configurations from a custom method
        services.AddAuthorizationConfiguration();

        //~ Add API explorer for generating API documentation
        services.AddEndpointsApiExplorer();

        //~ Add HttpContextAccessor for accessing HTTP context information
        services.AddHttpContextAccessor();

        //~ Add singleton services for IActionContextAccessor and IUrlHelperFactory
        services.AddSingleton<IActionContextAccessor, ActionContextAccessor>();
        services.AddSingleton<IUrlHelperFactory, UrlHelperFactory>();
        services.AddScoped<IGeminiService, GeminiService>();
        services.AddScoped<IAssessmentGeneratorService, AssessmentGeneratorService>();
        services.Configure<GeminiSettings>(
        configuration.GetSection("GeminiSettings")
        );

        services.AddHttpClient<IGeminiService, GeminiService>(client =>
        {
            client.BaseAddress = new Uri("https://generativelanguage.googleapis.com");
        });

        services.AddHttpClient<IAssessmentGeneratorService, AssessmentGeneratorService>();

        //~ Add application services from a custom method
        services.AddApplicationServices(configuration);
        services.AddHttpClient<IVideoAnalysisService, VideoAnalysisService>((sp, client) =>
        {
            var config = sp.GetRequiredService<IConfiguration>();
            var baseUrl = config["VideoAnalysis:PythonAIBaseUrl"] ?? "http://localhost:8000";
            var timeoutSeconds = int.Parse(config["VideoAnalysis:TimeoutSeconds"] ?? "30");

            client.BaseAddress = new Uri(baseUrl);
            client.Timeout = TimeSpan.FromSeconds(timeoutSeconds);
        });
        //~ Configure JWT settings from the application configuration
        services.Configure<Application.Common.User.Commands.Login.JWT>(configuration.GetSection("JWT"));


        services.AddCors(options =>
        {
            options.AddPolicy("AllowServerOrigin", builder =>
            {
                builder.AllowAnyOrigin()
                       .AllowAnyHeader()
                       .AllowAnyMethod();
            });
            options.AddPolicy("AllowLocalOrigin", builder =>
            {
                builder.WithOrigins(
                           "http://hiremeai-001-site1.qtempurl.com", 
                           "https://hiremeai-001-site1.qtempurl.com",
                           "http://hiremeai-001-site1.qtempurl.com:8080", 
                           "https://hiremeai-001-site1.qtempurl.com:8080",
                           "http://localhost:8080",
                           "http://localhost:8081",
                           "http://localhost:5173", 
                           "https://localhost:7022",
                           "http://37.61.221.77:2000"
                       )
                       .AllowAnyHeader()
                       .AllowAnyMethod()
                       .AllowCredentials();
            });
        });

        //~ Add Swagger/OpenAPI services for generating API documentation
        services.AddSwaggerGen(swagger =>
        {
            swagger.SwaggerDoc("Identity", new OpenApiInfo
            {
                Version = "v1",
                Title = "Identity API",
            });

            swagger.SwaggerDoc("Entity", new OpenApiInfo
            {
                Version = "v1",
                Title = "Entity API",
            });

            swagger.SwaggerDoc("Applicants", new OpenApiInfo
            {
                Version = "v1",
                Title = "Applicants API",
            });

            swagger.SwaggerDoc("Assessment", new OpenApiInfo
            {
                Version = "v1",
                Title = "Assessment API",
            });

            swagger.SwaggerDoc("Intelligence", new OpenApiInfo
            {
                Version = "v1",
                Title = "Intelligence API",
            });

            swagger.SwaggerDoc("Management", new OpenApiInfo
            {
                Version = "v1",
                Title = "Management API",
            });

            swagger.CustomSchemaIds(x => x.FullName);

            //~ Add custom document filters
            swagger.DocumentFilter<CustomConstantsDocumentFilter<Roles>>();
            //swagger.DocumentFilter<CustomConstantsDocumentFilter<Policies>>();

            //~ Include XML comments for Swagger
            //var xmlFilename = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
            //swagger.IncludeXmlComments(Path.Combine(AppContext.BaseDirectory, xmlFilename));

            //~ Add security definition for JWT Bearer authentication
            swagger.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme()
            {
                Name = "Authorization",
                Type = SecuritySchemeType.ApiKey,
                Scheme = "Bearer",
                BearerFormat = "JWT",
                In = ParameterLocation.Header,
                Description = "JWT Authorization header using the Bearer scheme. \r\n\r\n Enter 'Bearer' [space] and then your token in the text input below.\r\n\r\nExample: \"Bearer 1safsfsdfdfd\"",
            });

            //~ Add security requirement for JWT Bearer authentication
            swagger.AddSecurityRequirement(new OpenApiSecurityRequirement
            {
                {
                    new OpenApiSecurityScheme
                    {
                        Reference = new OpenApiReference
                        {
                            Type = ReferenceType.SecurityScheme,
                            Id = "Bearer"
                        }
                    },
                    //#if DEBUG || LOCAL
                    new List<string>()
                    {
                        ""
                    }
                    //#else
                    //new string[] {}
                    //#endif
                }
            });
        });

        //~ Configure IIS server options
        services.Configure<IISServerOptions>(options =>
        {
            options.MaxRequestBodySize = null; //~ No limit on request body size
        });

        //~ Configure Kestrel server options
        services.Configure<KestrelServerOptions>(options =>
        {
            options.Limits.MaxRequestBodySize = null; //~ No limit on request body size
            options.Limits.KeepAliveTimeout = TimeSpan.FromSeconds(90); //~ Set Keep-Alive timeout to 90 seconds
        });

        return services;
    }
}