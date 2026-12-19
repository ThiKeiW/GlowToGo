-- Seed inicial GlowToGo
-- Admin por defecto (usuario: adminGlowtGo). Password se almacena como hash bcrypt.
-- Antes de produccion, reemplazar password_hash con: npm run hash:admin <clave-segura>
INSERT INTO administradores (usuario, password_hash)
VALUES ('adminGlowtGo', '')
ON DUPLICATE KEY UPDATE usuario = VALUES(usuario);

INSERT INTO tipos (nombre) VALUES ('Maquillaje'), ('Skincare'), ('Accesorios'), ('Body mist')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

INSERT INTO marcas (nombre, logo_url, imagen_url) VALUES
('rhode',
 'https://images.seeklogo.com/logo-png/65/2/rhode-logo-png_seeklogo-656879.png',
 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSww1Y5HKgJ4n88eW6FYMu2MN95j6fZGxIDykqGqwoviDGFHOXNRtMwz_Q&s=10'),
('Victoria''s Secret',
 'https://1000logos.net/wp-content/uploads/2018/01/Victorias-Secret-Logo.png',
 'https://i.pinimg.com/736x/7c/5f/a6/7c5fa6a9d0517cf6c2fa6c43487081a6.jpg'),
('rare beauty',
 'https://dojiw2m9tvv09.cloudfront.net/135816/brand/logo-rare-beauty3328.webp',
 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSDToC6e_iZ5nYPEgXVbqwyBXtxSQiXIQQZmljriwop3y5dcNDD27qfyf62&s=10'),
('kiko milano',
 'https://res.cloudinary.com/deunyl3k1/image/upload/s---9-l9Jz_--/c_pad,h_800,w_800/v1/common/mall_common/0001/43/882002b2086d80d06a31d27d208871dd9b74d2b2.png',
 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQSd_D7ss6Vw7z5BnBH0x7Eff3ybhLkfRwQQFiF39xJ0jDEapvDePNT6wz&s=10'),
('huda beauty',
 'https://cdn.shopify.com/s/files/1/0700/5038/1902/collections/Huda_Beauty_b6414041-a90b-48aa-874e-6bd7d7b87a3b.png?v=1765132199',
 'https://image.dhgate.com/f3/albu/bw/t/28/d50ccdcf-34fa-4409-a9f0-f07d6ad61e7e.jpg'),
('Patrick Ta',
 'https://attachments.gorgias.help/cdn-cgi/image/quality=100,width=3840/https://attachments.gorgias.help/uploads.gorgias.io/0l9dY2VKjYB7rZkL/PatrickTa-Logo-RGB-Black-a503308b-0650-4858-9659-49ed7052ccf9.png',
 'https://patrickta.com/cdn/shop/files/blush_quiz_banner.jpg?v=1787611385&width=568'),
('Fenty beauty',
 'https://www.lawnmowerlawnmower.com/se/brands/fentybeauty_2023.png',
 'https://heshe.ps/web/image/product.template/22773/image_1024'),
('Sol de Janeiro',
 'https://www.scad.edu/sites/default/files/CAS-Career-Alumni-Services/Sol-de-Janeiro-logo.png',
 'https://media.johnlewiscontent.com/i/JohnLewis/sdj-hero-1-050625?fmt=auto'),
('Bath & Body Works',
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Bath_%26_Body_Works_logo.svg/1280px-Bath_%26_Body_Works_logo.svg.png?utm_source=es.wikipedia.org&utm_campaign=index&utm_content=thumbnail',
 'https://www.bathandbodyworks.com/dw/image/v2/BBDL_PRD/on/demandware.static/-/Sites-master-catalog/default/dw37aa94c5/hires/028029057_alt_1.jpg?sw=480&q=75&format=auto'),
('Charlotte Tilbury',
 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Charlotte_Tilbury_logo.svg/3840px-Charlotte_Tilbury_logo.svg.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail',
 'https://images.ctfassets.net/wlke2cbybljx/19ekr1t9WFOU6z66UYC3nM/3061930e8edbf5997eb449858f748e20/251027_Holiday-26_sl_SA_260604_PT_Franchise__R13__VM-RGB_1000x1000.jpg')
ON DUPLICATE KEY UPDATE logo_url = VALUES(logo_url), imagen_url = VALUES(imagen_url);
