using System;
using System.Collections.Generic;
using System.Linq;
using RingStore.Model;

namespace RingStore.Data
{
    public static class DbInitializer
    {
        public static void SeedData(AppDbContext context)
        {
            // If the database has already been seeded, skip it.
            if (context.Categories.Any() || context.Items.Any())
            {
                return;
            }

            // Define stock images for rings and accessories
            var solitaireImg1 = "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=80"; // Main oval
            var solitaireImg2 = "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80"; // Ring in box
            var solitaireImg3 = "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=80"; // Band details
            var solitaireImg4 = "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=1000&q=80"; // Flat lay
            var solitaireImg5 = "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80"; // Diamond sparkle

            var categoryEngagement = new Category
            {
                Name = "Engagement Rings",
                Description = "Crafted to capture your unique love story with ethical diamonds and timeless settings.",
                ImageUrl = "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=400&q=80"
            };

            var categoryWedding = new Category
            {
                Name = "Wedding Rings",
                Description = "Beautiful matching bands designed to be worn together in perfect harmony.",
                ImageUrl = "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80"
            };

            var categoryDiamonds = new Category
            {
                Name = "Diamonds",
                Description = "Hand-selected loose diamonds of exceptional cut, color, clarity, and carat weight.",
                ImageUrl = "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=400&q=80"
            };

            var categoryGemstones = new Category
            {
                Name = "Gemstones",
                Description = "Vibrant natural sapphires, emeralds, and rubies set in custom gold and platinum.",
                ImageUrl = "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=400&q=80"
            };

            var categoryJewelry = new Category
            {
                Name = "Jewelry",
                Description = "Exquisite necklaces, earrings, and bracelets for special milestones and daily luxury.",
                ImageUrl = "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=400&q=80"
            };

            context.Categories.AddRange(categoryEngagement, categoryWedding, categoryDiamonds, categoryGemstones, categoryJewelry);
            context.SaveChanges();

            // Seed Items for Engagement Rings
            var items = new List<Item>
            {
                new Item
                {
                    Name = "Nadia Oval Diamond Ring with Aria Contoured Band",
                    Description = "Our signature oval-cut diamond, held gracefully by 18k yellow gold claws. Paired with a delicate pavé diamond contoured crown wedding band for a luxurious, nested fit.",
                    Price = 1850.00m,
                    CategoryId = categoryEngagement.Id,
                    ImageUrls = new List<string> { solitaireImg1, solitaireImg2, solitaireImg3, solitaireImg4, solitaireImg5 }
                },
                new Item
                {
                    Name = "Demi Round Diamond Ring with Luxe Ballad Band",
                    Description = "A timeless design featuring a round brilliant-cut center diamond on a high-polish 18k white gold band, nested against a shimmering pavé eternity band.",
                    Price = 2150.00m,
                    CategoryId = categoryEngagement.Id,
                    ImageUrls = new List<string> { solitaireImg2, solitaireImg3, solitaireImg4, solitaireImg5, solitaireImg1 }
                },
                new Item
                {
                    Name = "Petite Twisted Vine Diamond Bridal Set",
                    Description = "Intertwining strands of polished metal and pavé diamonds weave together to support a stunning center diamond. Elegant and organic design in 18k white gold.",
                    Price = 2450.00m,
                    CategoryId = categoryEngagement.Id,
                    ImageUrls = new List<string> { solitaireImg3, solitaireImg4, solitaireImg5, solitaireImg1, solitaireImg2 }
                },
                new Item
                {
                    Name = "Petite Elodie Cushion Diamond Ring",
                    Description = "A classic four-prong setting that showcases an exquisite cushion-cut center diamond. Clean lines meet premium comfort in 18k yellow gold.",
                    Price = 1980.00m,
                    CategoryId = categoryEngagement.Id,
                    ImageUrls = new List<string> { solitaireImg4, solitaireImg5, solitaireImg1, solitaireImg2, solitaireImg3 }
                },

                // Seed Items for Wedding Rings
                new Item
                {
                    Name = "Luxe Ballad Pavé Diamond Ring",
                    Description = "A row of shimmering round brilliant diamonds flows half-way around this classic band, creating a breathtaking statement of everlasting love.",
                    Price = 950.00m,
                    CategoryId = categoryWedding.Id,
                    ImageUrls = new List<string> {
                        "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80"
                    }
                },
                new Item
                {
                    Name = "Aria Contoured Diamond Wedding Band",
                    Description = "Designed to match our contoured engagement ring styles, this ring curves gently with light catching brilliant pavé stones. Set in 18k yellow gold.",
                    Price = 820.00m,
                    CategoryId = categoryWedding.Id,
                    ImageUrls = new List<string> {
                        "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80"
                    }
                },

                // Seed Items for Gemstones
                new Item
                {
                    Name = "Orion Emerald Cut Sapphire Ring",
                    Description = "A deep royal blue emerald-cut sapphire is flanked by two sparkling trapezoid side diamonds. Set in high-grade platinum.",
                    Price = 3200.00m,
                    CategoryId = categoryGemstones.Id,
                    ImageUrls = new List<string> {
                        "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80"
                    }
                },

                // Seed Items for Jewelry
                new Item
                {
                    Name = "Svenson Diamond Tennis Bracelet",
                    Description = "A continuous line of matching round brilliant diamonds set in a classic four-prong white gold mounting. Ultimate elegance for the wrist.",
                    Price = 4500.00m,
                    CategoryId = categoryJewelry.Id,
                    ImageUrls = new List<string> {
                        "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80"
                    }
                },
                new Item
                {
                    Name = "Solitaire Diamond Pendant Necklace",
                    Description = "Suspended from a delicate 18-inch cable chain, a single selected brilliant-cut round diamond catches the light with every movement.",
                    Price = 1100.00m,
                    CategoryId = categoryJewelry.Id,
                    ImageUrls = new List<string> {
                        "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=80",
                        "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80"
                    }
                }
            };

            context.Items.AddRange(items);
            context.SaveChanges();
        }
    }
}
