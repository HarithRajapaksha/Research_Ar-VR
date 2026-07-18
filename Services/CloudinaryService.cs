using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace RingStore.Services
{
    public class CloudinaryService : ICloudinaryService
    {
        private readonly Cloudinary? _cloudinary;
        private readonly bool _isMocked;
        private readonly ILogger<CloudinaryService> _logger;

        public CloudinaryService(IConfiguration config, ILogger<CloudinaryService> logger)
        {
            _logger = logger;
            var cloudName = config["Cloudinary:CloudName"];
            var apiKey = config["Cloudinary:ApiKey"];
            var apiSecret = config["Cloudinary:ApiSecret"];

            if (string.IsNullOrEmpty(cloudName) || cloudName == "your_cloud_name" ||
                string.IsNullOrEmpty(apiKey) || apiKey == "your_api_key" ||
                string.IsNullOrEmpty(apiSecret) || apiSecret == "your_api_secret")
            {
                _isMocked = true;
                _logger.LogWarning("Cloudinary is not fully configured in appsettings.json. Running in MOCK upload mode using Unsplash sample jewelry image URLs.");
            }
            else
            {
                var account = new Account(cloudName, apiKey, apiSecret);
                _cloudinary = new Cloudinary(account);
            }
        }

        public async Task<string> UploadImageAsync(IFormFile file)
        {
            if (file.Length == 0)
                throw new ArgumentException("File is empty");

            if (_isMocked)
            {
                // Return a nice random stock jewelry image from Unsplash as mockup URL
                string[] mockImages = {
                    "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80", // ring
                    "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80", // ring 2
                    "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80", // necklace
                    "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=800&q=80", // earrings
                    "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80"  // diamond
                };
                
                // Pick one randomly or based on fileName hash to keep it consistent
                int index = Math.Abs(file.FileName.GetHashCode()) % mockImages.Length;
                await Task.Delay(200); // Simulate upload latency
                return mockImages[index];
            }

            using var stream = file.OpenReadStream();
            var uploadParams = new ImageUploadParams
            {
                File = new FileDescription(file.FileName, stream),
                Transformation = new Transformation().Width(1000).Height(1000).Crop("limit"),
                Folder = "jewelry_shop"
            };

            var uploadResult = await _cloudinary!.UploadAsync(uploadParams);

            if (uploadResult.Error != null)
                throw new Exception($"Cloudinary upload failed: {uploadResult.Error.Message}");

            return uploadResult.SecureUrl.ToString();
        }
    }
}
