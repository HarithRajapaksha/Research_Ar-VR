using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RingStore.Data;
using RingStore.DTO;
using RingStore.Model;
using RingStore.Services;

namespace RingStore.Controller
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CategoryController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ICloudinaryService _cloudinaryService;

        public CategoryController(AppDbContext context, ICloudinaryService cloudinaryService)
        {
            _context = context;
            _cloudinaryService = cloudinaryService;
        }

        // GET: api/category
        [AllowAnonymous]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<CategoryResponseDto>>> GetCategories()
        {
            var categories = await _context.Categories
                .Select(c => new CategoryResponseDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Description = c.Description,
                    ImageUrl = c.ImageUrl
                })
                .ToListAsync();

            return Ok(categories);
        }

        // GET: api/category/5
        [AllowAnonymous]
        [HttpGet("{id}")]
        public async Task<ActionResult<CategoryResponseDto>> GetCategory(int id)
        {
            var category = await _context.Categories.FindAsync(id);

            if (category == null)
            {
                return NotFound($"Category with ID {id} not found.");
            }

            var response = new CategoryResponseDto
            {
                Id = category.Id,
                Name = category.Name,
                Description = category.Description,
                ImageUrl = category.ImageUrl
            };

            return Ok(response);
        }

        // POST: api/category
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<ActionResult<CategoryResponseDto>> CreateCategory([FromForm] CategoryCreateDto dto)
        {
            if (await _context.Categories.AnyAsync(c => c.Name.ToLower() == dto.Name.ToLower()))
            {
                return BadRequest($"Category with name '{dto.Name}' already exists.");
            }

            if (dto.Image == null || dto.Image.Length == 0)
            {
                return BadRequest("A valid category image file is required.");
            }

            string imageUrl;
            try
            {
                imageUrl = await _cloudinaryService.UploadImageAsync(dto.Image);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Category image upload failed: {ex.Message}");
            }

            var category = new Category
            {
                Name = dto.Name.Trim(),
                Description = dto.Description.Trim(),
                ImageUrl = imageUrl
            };

            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            var response = new CategoryResponseDto
            {
                Id = category.Id,
                Name = category.Name,
                Description = category.Description,
                ImageUrl = category.ImageUrl
            };

            return CreatedAtAction(nameof(GetCategory), new { id = category.Id }, response);
        }

        // PUT: api/category/5
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCategory(int id, [FromForm] CategoryUpdateDto dto)
        {
            var category = await _context.Categories.FindAsync(id);

            if (category == null)
            {
                return NotFound($"Category with ID {id} not found.");
            }

            if (await _context.Categories.AnyAsync(c => c.Name.ToLower() == dto.Name.ToLower() && c.Id != id))
            {
                return BadRequest($"Another category with name '{dto.Name}' already exists.");
            }

            if (dto.Image != null && dto.Image.Length > 0)
            {
                try
                {
                    var imageUrl = await _cloudinaryService.UploadImageAsync(dto.Image);
                    category.ImageUrl = imageUrl;
                }
                catch (Exception ex)
                {
                    return StatusCode(500, $"Category image upload failed: {ex.Message}");
                }
            }

            category.Name = dto.Name.Trim();
            category.Description = dto.Description.Trim();

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/category/5
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var category = await _context.Categories.FindAsync(id);

            if (category == null)
            {
                return NotFound($"Category with ID {id} not found.");
            }

            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();

            return NoContent();
        }



         //test api
        [AllowAnonymous]
        [HttpGet("test")]
        public async Task<ActionResult<CategoryResponseDto>> TestApi()
        {
          
            return Ok("API is working");
            
        }


    }
}
