import Typography from '@mui/material/Typography';
import { ProductCatalog } from '@/components/products/ProductCatalog';

export default function ProductsPage() {
  return (
    <>
      <Typography variant="h1" sx={{ mb: 3 }}>
        Produtos
      </Typography>
      <ProductCatalog />
    </>
  );
}
