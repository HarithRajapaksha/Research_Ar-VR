using RingStore.Model;

namespace RingStore.Services
{
    public interface ITokenService
    {
        string CreateToken(User user);
    }
}
