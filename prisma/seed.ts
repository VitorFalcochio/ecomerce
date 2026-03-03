import { PrismaClient, ProductStatus, SellerStatus, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const commissionConfig = await prisma.commissionConfig.upsert({
    where: { id: "default-commission-config" },
    create: {
      id: "default-commission-config",
      defaultPercentage: 12.5,
      premiumPercentage: 8.5,
      isActive: true
    },
    update: {
      defaultPercentage: 12.5,
      premiumPercentage: 8.5,
      isActive: true,
      appliesUntil: null
    }
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@vapt.com" },
    create: {
      name: "Admin VAPT",
      email: "admin@vapt.com",
      passwordHash: "$2b$12$8AUYvf0pS/17K9mD0HWOzeDkB.N6XxI6hX3T20QK0nCqQ4M7cxf4y",
      role: UserRole.ADMIN
    },
    update: {
      name: "Admin VAPT",
      role: UserRole.ADMIN,
      isActive: true
    }
  });

  const sellerUser = await prisma.user.upsert({
    where: { email: "seller@vapt.com" },
    create: {
      name: "Loja Exemplo",
      email: "seller@vapt.com",
      passwordHash: "$2b$12$8AUYvf0pS/17K9mD0HWOzeDkB.N6XxI6hX3T20QK0nCqQ4M7cxf4y",
      role: UserRole.SELLER
    },
    update: {
      name: "Loja Exemplo",
      role: UserRole.SELLER,
      isActive: true
    }
  });

  const sellerProfile = await prisma.sellerProfile.upsert({
    where: { userId: sellerUser.id },
    create: {
      userId: sellerUser.id,
      storeName: "Loja Exemplo Oficial",
      document: "12.345.678/0001-90",
      description: "Produtos de demonstração da plataforma VAPT.",
      status: SellerStatus.APPROVED,
      approvedAt: new Date(),
      approvedById: admin.id,
      commissionPercentage: 12.5
    },
    update: {
      storeName: "Loja Exemplo Oficial",
      status: SellerStatus.APPROVED,
      approvedAt: new Date(),
      approvedById: admin.id,
      commissionPercentage: 12.5
    }
  });

  const categoriesData = [
    { name: "Eletrônicos", slug: "eletronicos", description: "Gadgets, áudio, vídeo e acessórios." },
    { name: "Casa e Cozinha", slug: "casa-e-cozinha", description: "Utilidades, organização e decoração." },
    { name: "Moda", slug: "moda", description: "Roupas, calçados e acessórios." }
  ];

  const categories = [];
  for (const category of categoriesData) {
    const created = await prisma.category.upsert({
      where: { slug: category.slug },
      create: category,
      update: category
    });
    categories.push(created);
  }

  await prisma.product.upsert({
    where: { slug: "fone-bluetooth-vapt-pro" },
    create: {
      sellerProfileId: sellerProfile.id,
      categoryId: categories[0].id,
      name: "Fone Bluetooth VAPT Pro",
      slug: "fone-bluetooth-vapt-pro",
      description: "Fone sem fio com cancelamento de ruído e 30h de bateria.",
      sku: "VAPT-FONE-001",
      price: 299.9,
      compareAtPrice: 349.9,
      stock: 120,
      status: ProductStatus.ACTIVE,
      images: [
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
        "https://images.unsplash.com/photo-1484704849700-f032a568e944"
      ]
    },
    update: {
      price: 299.9,
      stock: 120,
      status: ProductStatus.ACTIVE
    }
  });

  await prisma.product.upsert({
    where: { slug: "kit-panelas-smart-chef" },
    create: {
      sellerProfileId: sellerProfile.id,
      categoryId: categories[1].id,
      name: "Kit Panelas Smart Chef",
      slug: "kit-panelas-smart-chef",
      description: "Conjunto com 5 panelas antiaderentes para uso diário.",
      sku: "VAPT-COZ-010",
      price: 459.9,
      stock: 45,
      status: ProductStatus.ACTIVE,
      images: ["https://images.unsplash.com/photo-1584990347449-a5d83b8b54fd"]
    },
    update: {
      price: 459.9,
      stock: 45,
      status: ProductStatus.ACTIVE
    }
  });

  console.log("Seed executado com sucesso", {
    commissionConfigId: commissionConfig.id,
    adminId: admin.id,
    sellerProfileId: sellerProfile.id,
    categories: categories.length
  });
}

main()
  .catch((error) => {
    console.error("Erro no seed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
