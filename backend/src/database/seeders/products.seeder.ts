import { Product } from '../../models';

const exampleProducts = [
  { name: 'Arroz branco 5kg', priceCents: 2890, stock: 25 },
  { name: 'Feijão carioca 1kg', priceCents: 849, stock: 40 },
  { name: 'Macarrão espaguete 500g', priceCents: 479, stock: 60 },
  { name: 'Açúcar refinado 1kg', priceCents: 529, stock: 35 },
  { name: 'Café torrado e moído 500g', priceCents: 1899, stock: 18 },
  { name: 'Óleo de soja 900ml', priceCents: 789, stock: 30 },
  { name: 'Leite integral 1L', priceCents: 549, stock: 48 },
  { name: 'Ovos brancos (dúzia)', priceCents: 1290, stock: 12 },
  { name: 'Pão francês (unidade)', priceCents: 75, stock: 100 },
  { name: 'Queijo muçarela 400g', priceCents: 2199, stock: 8 },
  { name: 'Manteiga com sal 200g', priceCents: 1349, stock: 0 },
  { name: 'Banana prata 1kg', priceCents: 699, stock: 22 },
  { name: 'Tomate italiano 1kg', priceCents: 899, stock: 3 },
  { name: 'Água mineral 1,5L', priceCents: 329, stock: 72 },
  { name: 'Detergente neutro 500ml', priceCents: 249, stock: 45 },
  { name: 'Papel higiênico 12 rolos', priceCents: 1999, stock: 1 },
  { name: 'Azeite extravirgem 500ml', priceCents: 4290, stock: 0 },
  // Preços para demonstrar que 0,10 + 0,20 dá exatamente 0,30
  { name: 'Bala de hortelã (unidade)', priceCents: 10, stock: 200 },
  { name: 'Chiclete de menta (unidade)', priceCents: 20, stock: 150 },
];

/** Só insere com a tabela vazia, então reiniciar o container não duplica nem repõe produtos. */
export async function seedProducts(): Promise<void> {
  const existingProducts = await Product.count();
  if (existingProducts > 0) return;

  await Product.bulkCreate(exampleProducts);
}
