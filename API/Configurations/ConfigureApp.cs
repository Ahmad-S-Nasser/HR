//using API.Hubs;
using Infrastructure;
using Swashbuckle.AspNetCore.SwaggerUI;

namespace Configurations
{
    public static class ConfigureApp
    {
        public static WebApplication ConfigureApplication(this WebApplication app)
        {
            //if (app.Environment.IsDevelopment())
            //{
                // Initialise and seed database
                try 
                {
                    using (var scope = app.Services.CreateScope())
                    {
                        var initialiser = scope.ServiceProvider.GetRequiredService<ApplicationDbContextInitialiser>();
                        initialiser.InitialiseAsync().Wait();
                    }
                }
                catch (Exception ex)
                {
                    app.Logger.LogCritical(ex, "Critical failure during database initialization. The application will continue to start, but DB-dependent features may fail.");
                }
            //}
//#if DEBUG || LOCAL || LIVESTAGE
            app.UseSwagger();
            app.UseSwaggerUI(c =>
            {
                c.SwaggerEndpoint("/swagger/Common/swagger.json", "Common API v1");
                c.SwaggerEndpoint("/swagger/AI/swagger.json", "AI API v1");

                c.RoutePrefix = "swagger";
                c.DocExpansion(DocExpansion.None);
                c.DisplayOperationId();
                c.DisplayRequestDuration();
                c.EnableFilter();
                c.InjectJavascript("/swagger-custom.js");
            });
            //#endif
            //app.UseCors("AllowSpecificOrigin");
            //app.UseCors("AllowOrigin");
            //app.UseCors("AllowServerOrigin");
            app.UseCors("AllowLocalOrigin");
            //app.UseHttpsRedirection();
            app.UseDefaultFiles();
            app.UseStaticFiles();
            app.UseRouting();
            app.UseAuthentication();
            app.UseAuthorization();
            app.UseAntiforgery();

#pragma warning disable ASP0014 // Suggest using top level route registrations
            app.UseEndpoints(endpoints => endpoints.MapControllerRoute(
                name: "default",
                pattern: "{controller}/{action=Index}/{id?}"));
#pragma warning restore ASP0014 // Suggest using top level route registrations
            //app.UseEndpoints(endpoints =>
            //{
            //    endpoints.MapHub<AudioHub>("/audioHub");
            //});

            app.MapControllers();
            app.MapFallbackToFile("index.html");
    
            
            return app;
        }
    }
}