using Google.Apis.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RingStore.Data;
using RingStore.DTO;
using RingStore.Model;
using RingStore.Services;

namespace RingStore.Controller
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ITokenService _tokenService;
        private readonly IConfiguration _config;

        public AuthController(AppDbContext context, ITokenService tokenService, IConfiguration config)
        {
            _context = context;
            _tokenService = tokenService;
            _config = config;
        }

        // POST: api/auth/register
        [HttpPost("register")]
        public async Task<ActionResult<AuthResponseDto>> Register(RegisterDto registerDto)
        {
            if (await UserExists(registerDto.Username))
            {
                return BadRequest("Username is already taken.");
            }

            var user = new User
            {
                Username = registerDto.Username.ToLower().Trim(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password),
                Role = UserRole.User
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return new AuthResponseDto
            {
                Username = user.Username,
                Role = user.Role.ToString(),
                Token = _tokenService.CreateToken(user)
            };
        }

        // POST: api/auth/login
        [HttpPost("login")]
        public async Task<ActionResult<AuthResponseDto>> Login(LoginDto loginDto)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Username == loginDto.Username.ToLower().Trim());

            if (user == null)
            {
                return Unauthorized("Invalid username or password.");
            }

            var result = BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash);

            if (!result)
            {
                return Unauthorized("Invalid username or password.");
            }

            return new AuthResponseDto
            {
                Username = user.Username,
                Role = user.Role.ToString(),
                Token = _tokenService.CreateToken(user)
            };
        }

        // POST: api/auth/create-admin
        [Authorize(Roles = "Admin")]
        [HttpPost("create-admin")]
        public async Task<ActionResult<AuthResponseDto>> CreateAdmin(CreateAdminDto createAdminDto)
        {
            if (await UserExists(createAdminDto.Username))
            {
                return BadRequest("Username is already taken.");
            }

            var user = new User
            {
                Username = createAdminDto.Username.ToLower().Trim(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(createAdminDto.Password),
                Role = UserRole.Admin
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return new AuthResponseDto
            {
                Username = user.Username,
                Role = user.Role.ToString(),
                Token = _tokenService.CreateToken(user)
            };
        }

        // POST: api/auth/google
        [HttpPost("google")]
        public async Task<ActionResult<AuthResponseDto>> GoogleLogin(GoogleLoginDto googleLoginDto)
        {
            try
            {
                var clientId = _config["Google:ClientId"];
                var settings = new GoogleJsonWebSignature.ValidationSettings
                {
                    Audience = new List<string> { clientId! }
                };

                var payload = await GoogleJsonWebSignature.ValidateAsync(googleLoginDto.IdToken, settings);
                if (payload == null)
                {
                    return BadRequest("Invalid Google token.");
                }

                // Check if user already exists by Google Subject ID or Email
                var user = await _context.Users
                    .FirstOrDefaultAsync(u => u.GoogleId == payload.Subject || u.Email == payload.Email);

                if (user == null)
                {
                    // Create user
                    var username = !string.IsNullOrWhiteSpace(payload.Name) 
                        ? payload.Name.Replace(" ", "").ToLower() 
                        : payload.Email.Split('@')[0].ToLower();

                    // Make sure username is unique
                    var baseUsername = username;
                    int count = 1;
                    while (await _context.Users.AnyAsync(u => u.Username == username))
                    {
                        username = $"{baseUsername}{count++}";
                    }

                    user = new User
                    {
                        Username = username,
                        Email = payload.Email,
                        GoogleId = payload.Subject,
                        Role = UserRole.User
                    };

                    _context.Users.Add(user);
                    await _context.SaveChangesAsync();
                }
                else
                {
                    // If user exists but didn't have GoogleId set, link it
                    if (string.IsNullOrEmpty(user.GoogleId))
                    {
                        user.GoogleId = payload.Subject;
                        user.Email = payload.Email;
                        await _context.SaveChangesAsync();
                    }
                }

                return new AuthResponseDto
                {
                    Username = user.Username,
                    Role = user.Role.ToString(),
                    Token = _tokenService.CreateToken(user)
                };
            }
            catch (InvalidJwtException ex)
            {
                return BadRequest($"Google validation failed: {ex.Message}");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred during Google sign-in: {ex.Message}");
            }
        }

        private async Task<bool> UserExists(string username)
        {
            return await _context.Users.AnyAsync(u => u.Username == username.ToLower().Trim());
        }
    }
}
