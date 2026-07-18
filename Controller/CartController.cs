using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RingStore.Data;
using RingStore.DTO;
using RingStore.Model;
using System.Security.Claims;

namespace RingStore.Controller
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CartController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CartController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/cart
        [HttpGet]
        public async Task<ActionResult<CartResponseDto>> GetCart()
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var cartItems = await _context.CartItems
                .Include(c => c.Item)
                .Where(c => c.UserId == userId.Value)
                .ToListAsync();

            var response = new CartResponseDto
            {
                Items = cartItems.Select(c => new CartItemResponseDto
                {
                    CartItemId = c.Id,
                    ItemId = c.ItemId,
                    ItemName = c.Item != null ? c.Item.Name : string.Empty,
                    ItemDescription = c.Item != null ? c.Item.Description : string.Empty,
                    ItemPrice = c.Item != null ? c.Item.Price : 0,
                    ImageUrls = c.Item != null ? c.Item.ImageUrls : new List<string>(),
                    Quantity = c.Quantity
                }).ToList()
            };

            return Ok(response);
        }

        // POST: api/cart
        [HttpPost]
        public async Task<ActionResult<CartResponseDto>> AddToCart(AddToCartDto dto)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            // Validate Item
            var item = await _context.Items.FindAsync(dto.ItemId);
            if (item == null)
            {
                return NotFound($"Item with ID {dto.ItemId} not found.");
            }

            // Check if item already exists in user's cart
            var existingCartItem = await _context.CartItems
                .FirstOrDefaultAsync(c => c.UserId == userId.Value && c.ItemId == dto.ItemId);

            if (existingCartItem != null)
            {
                existingCartItem.Quantity += dto.Quantity;
            }
            else
            {
                var newCartItem = new CartItem
                {
                    UserId = userId.Value,
                    ItemId = dto.ItemId,
                    Quantity = dto.Quantity
                };
                _context.CartItems.Add(newCartItem);
            }

            await _context.SaveChangesAsync();

            // Return updated cart
            return await GetCart();
        }

        // PUT: api/cart/5
        [HttpPut("{cartItemId}")]
        public async Task<ActionResult<CartResponseDto>> UpdateCartItemQuantity(int cartItemId, UpdateCartItemDto dto)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var cartItem = await _context.CartItems.FindAsync(cartItemId);

            if (cartItem == null)
            {
                return NotFound($"Cart item with ID {cartItemId} not found.");
            }

            // Verify ownership
            if (cartItem.UserId != userId.Value)
            {
                return Forbid("You do not have permission to modify this cart item.");
            }

            cartItem.Quantity = dto.Quantity;
            await _context.SaveChangesAsync();

            return await GetCart();
        }

        // DELETE: api/cart/5
        [HttpDelete("{cartItemId}")]
        public async Task<ActionResult<CartResponseDto>> RemoveFromCart(int cartItemId)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var cartItem = await _context.CartItems.FindAsync(cartItemId);

            if (cartItem == null)
            {
                return NotFound($"Cart item with ID {cartItemId} not found.");
            }

            // Verify ownership
            if (cartItem.UserId != userId.Value)
            {
                return Forbid("You do not have permission to modify this cart item.");
            }

            _context.CartItems.Remove(cartItem);
            await _context.SaveChangesAsync();

            return await GetCart();
        }

        // Helpers
        private int? GetUserId()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (int.TryParse(userIdString, out int userId))
            {
                return userId;
            }
            return null;
        }
    }
}
