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
    public class ItemController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ICloudinaryService _cloudinaryService;

        public ItemController(AppDbContext context, ICloudinaryService cloudinaryService)
        {
            _context = context;
            _cloudinaryService = cloudinaryService;
        }

        // GET: api/item
        [AllowAnonymous]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ItemResponseDto>>> GetItems([FromQuery] int? categoryId)
        {
            var query = _context.Items.Include(i => i.Category).AsQueryable();

            if (categoryId.HasValue)
            {
                query = query.Where(i => i.CategoryId == categoryId.Value);
            }

            var items = await query
                .Select(i => new ItemResponseDto
                {
                    Id = i.Id,
                    Name = i.Name,
                    Description = i.Description,
                    Price = i.Price,
                    ImageUrls = i.ImageUrls,
                    CategoryId = i.CategoryId,
                    CategoryName = i.Category != null ? i.Category.Name : string.Empty
                })
                .ToListAsync();

            return Ok(items);
        }

        // GET: api/item/5
        [AllowAnonymous]
        [HttpGet("{id}")]
        public async Task<ActionResult<ItemResponseDto>> GetItem(int id)
        {
            var item = await _context.Items
                .Include(i => i.Category)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (item == null)
            {
                return NotFound($"Item with ID {id} not found.");
            }

            var response = new ItemResponseDto
            {
                Id = item.Id,
                Name = item.Name,
                Description = item.Description,
                Price = item.Price,
                ImageUrls = item.ImageUrls,
                CategoryId = item.CategoryId,
                CategoryName = item.Category != null ? item.Category.Name : string.Empty
            };

            return Ok(response);
        }

        // POST: api/item
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<ActionResult<ItemResponseDto>> CreateItem([FromForm] ItemCreateDto dto)
        {
            // Validate Category
            var category = await _context.Categories.FindAsync(dto.CategoryId);
            if (category == null)
            {
                return BadRequest($"Category with ID {dto.CategoryId} does not exist.");
            }

            // Enforce exactly 5 images as requested
            if (dto.Images == null || dto.Images.Count != 5)
            {
                return BadRequest("Exactly 5 images must be provided for jewelry item creation.");
            }

            var imageUrls = new List<string>();
            try
            {
                foreach (var file in dto.Images)
                {
                    if (file.Length == 0)
                    {
                        return BadRequest("One of the uploaded files is empty.");
                    }
                    var url = await _cloudinaryService.UploadImageAsync(file);
                    imageUrls.Add(url);
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Image upload failed: {ex.Message}");
            }

            var item = new Item
            {
                Name = dto.Name.Trim(),
                Description = dto.Description.Trim(),
                Price = dto.Price,
                CategoryId = dto.CategoryId,
                ImageUrls = imageUrls
            };

            _context.Items.Add(item);
            await _context.SaveChangesAsync();

            var response = new ItemResponseDto
            {
                Id = item.Id,
                Name = item.Name,
                Description = item.Description,
                Price = item.Price,
                ImageUrls = item.ImageUrls,
                CategoryId = item.CategoryId,
                CategoryName = category.Name
            };

            return CreatedAtAction(nameof(GetItem), new { id = item.Id }, response);
        }

        // PUT: api/item/5
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateItem(int id, [FromForm] ItemUpdateDto dto)
        {
            var item = await _context.Items.FindAsync(id);
            if (item == null)
            {
                return NotFound($"Item with ID {id} not found.");
            }

            // Validate Category
            var category = await _context.Categories.FindAsync(dto.CategoryId);
            if (category == null)
            {
                return BadRequest($"Category with ID {dto.CategoryId} does not exist.");
            }

            // If new images are supplied, they must be exactly 5 images to replace the old ones
            if (dto.Images != null && dto.Images.Count > 0)
            {
                if (dto.Images.Count != 5)
                {
                    return BadRequest("If uploading new images, you must provide exactly 5 images.");
                }

                var imageUrls = new List<string>();
                try
                {
                    foreach (var file in dto.Images)
                    {
                        if (file.Length == 0)
                        {
                            return BadRequest("One of the uploaded files is empty.");
                        }
                        var url = await _cloudinaryService.UploadImageAsync(file);
                        imageUrls.Add(url);
                    }
                    item.ImageUrls = imageUrls; // replace old URLs
                }
                catch (Exception ex)
                {
                    return StatusCode(500, $"Image upload failed: {ex.Message}");
                }
            }

            item.Name = dto.Name.Trim();
            item.Description = dto.Description.Trim();
            item.Price = dto.Price;
            item.CategoryId = dto.CategoryId;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/item/5
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteItem(int id)
        {
            var item = await _context.Items.FindAsync(id);
            if (item == null)
            {
                return NotFound($"Item with ID {id} not found.");
            }

            _context.Items.Remove(item);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
