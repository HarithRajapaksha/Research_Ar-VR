using Microsoft.AspNetCore.Http;

namespace RingStore.Services
{
    public interface ICloudinaryService
    {
        Task<string> UploadImageAsync(IFormFile file);
    }
}
