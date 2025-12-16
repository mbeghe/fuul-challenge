# NFT Marketplace Checkout System

Sistema de checkout para marketplace de NFTs que calcula el precio total de un carrito de items aplicando diversas reglas de descuento.

## Descripción

Este proyecto implementa un sistema de checkout usando NestJS que permite:

- Gestionar múltiples carritos de compra de forma concurrente
- Aplicar reglas de descuento dinámicas y extensibles
- Calcular precios totales considerando promociones y descuentos
- Validar productos y manejar errores de forma robusta

## Instalación

```bash
yarn install
```

## Cómo usar la aplicación

### Iniciar la aplicación

```bash
# Modo desarrollo (con hot-reload)
yarn start:dev

# Modo producción
yarn start:prod
```

La aplicación se ejecutará en `http://localhost:3000`

## Endpoints disponibles

Todos los endpoints están bajo el prefijo `/carts`.

### Crear un carrito

**POST** `/carts`

Crea un nuevo carrito y retorna su ID único.

**Respuesta:**
```json
{
  "cartId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Ejemplo:**
```bash
curl -X POST http://localhost:3000/carts
```

### Agregar un item al carrito

**POST** `/carts/:cartId/scan`

Agrega un producto al carrito especificado.

**Parámetros:**
- `cartId` (path): ID del carrito

**Body:**
```json
{
  "productCode": "APE"
}
```

**Respuesta:**
```json
{
  "message": "Item scanned successfully"
}
```

**Ejemplo:**
```bash
curl -X POST http://localhost:3000/carts/550e8400-e29b-41d4-a716-446655440000/scan \
  -H "Content-Type: application/json" \
  -d '{"productCode": "APE"}'
```

**Códigos de producto válidos:**
- `APE` - Bored Apes (75 ETH)
- `PUNK` - Crypto Punks (60 ETH)
- `MEEBIT` - Meebits (4 ETH)

### Obtener total del carrito

**GET** `/carts/:cartId/total`

Calcula y retorna el total del carrito aplicando todas las reglas de descuento.

**Parámetros:**
- `cartId` (path): ID del carrito

**Respuesta:**
```json
{
  "total": 139,
  "currency": "ETH"
}
```

**Ejemplo:**
```bash
curl http://localhost:3000/carts/550e8400-e29b-41d4-a716-446655440000/total
```

## Flujo de uso completo

1. Crear un carrito:
   ```bash
   POST /carts
   # Respuesta: { "cartId": "..." }
   ```

2. Agregar productos:
   ```bash
   POST /carts/{cartId}/scan
   Body: { "productCode": "APE" }
   
   POST /carts/{cartId}/scan
   Body: { "productCode": "PUNK" }
   ```

3. Obtener total:
   ```bash
   GET /carts/{cartId}/total
   # Respuesta: { "total": 135, "currency": "ETH" }
   ```

## Reglas de descuento actuales

### 2-for-1 Promotion (APE)
- **Producto:** APE
- **Regla:** Compra 2 APE, obtén 1 APE gratis
- **Ejemplo:** 3 APE items = 2 × 75 ETH = 150 ETH (en lugar de 3 × 75 ETH = 225 ETH)

### Bulk Purchase Discount (PUNK)
- **Producto:** PUNK
- **Regla:** Compra 3 o más items PUNK, precio por unidad reduce 20%
- **Ejemplo:** 4 PUNK items = 4 × 48 ETH = 192 ETH (en lugar de 4 × 60 ETH = 240 ETH)

## Testing

### Ejecutar tests unitarios

```bash
yarn test
```

Los tests unitarios cubren:
- `ProductService` - Obtención de precios y validación de productos
- `CartService` - Gestión de carritos y aislamiento entre carritos
- `PricingService` - Aplicación de reglas de descuento
- `CheckoutService` - Cálculo de totales con descuentos

### Ejecutar tests end-to-end

```bash
yarn test:e2e
```

Los tests e2e validan los siguientes escenarios:

#### Escenario 1: APE, PUNK, MEEBIT
- **Items:** APE, PUNK, MEEBIT
- **Total esperado:** 139 ETH
- **Cálculo:** 75 + 60 + 4 = 139

#### Escenario 2: APE, PUNK, APE
- **Items:** APE, PUNK, APE (2 APE, 1 PUNK)
- **Total esperado:** 135 ETH
- **Cálculo:** (2 APE con descuento 2-for-1: 150) + 60 = 210, 2 APE deberían ser 75 cada uno, total 150, menos 75 del descuento = 75, más 60 = 135.

#### Escenario 3: PUNK, PUNK, PUNK, APE, PUNK
- **Items:** 4 PUNK, 1 APE
- **Total esperado:** 267 ETH
- **Cálculo:** 4 PUNK con descuento 20% (4 × 48 = 192) + 75 = 267

#### Escenario 4: APE, PUNK, APE, APE, MEEBIT, PUNK, PUNK
- **Items:** 3 APE, 3 PUNK, 1 MEEBIT
- **Total esperado:** 298 ETH
- **Cálculo:** 3 APE con descuento 2-for-1 (150) + 3 PUNK con descuento 20% (144) + 4 = 298

#### Escenario 5: Múltiples carritos concurrentes
- Valida que múltiples usuarios pueden usar la aplicación simultáneamente sin que se mezclen los items de sus carritos

#### Escenario 6: Aislamiento de carritos
- Valida que cada carrito mantiene su estado independiente

### Cobertura de tests

```bash
yarn test:cov
```

## Cómo agregar nuevas reglas de descuento

El sistema está diseñado para ser fácilmente extensible. Para agregar una nueva regla de descuento:

### 1. Definir la regla en `src/constants/pricing-rules.ts`

Las reglas siguen la interfaz `PricingRule`:

```typescript
export interface PricingRule {
  productCode: string;  // Código del producto al que aplica
  apply(quantity: number, price: number): number;  // Función que calcula el descuento
}
```

**Importante:** La función `apply` debe retornar un número **negativo** que representa el descuento a aplicar.

### 2. Ejemplo: Agregar descuento por cantidad para MEEBIT

```typescript
// En src/constants/pricing-rules.ts
import { PricingRule } from '../types/pricing-rule.interface';
import { ProductCode } from './product-codes';

export const PRICING_RULES: Record<string, PricingRule> = {
  // ... reglas existentes ...
  
  MEEBIT_BULK_10: {
    productCode: ProductCode.MEEBIT,
    apply: (quantity: number, price: number): number => {
      if (quantity < 10) return 0;
      // Descuento del 15% para 10 o más items
      const discountPerUnit = price * 0.15;
      return -(quantity * discountPerUnit);
    },
  },
} as const;
```

### 3. Múltiples reglas para el mismo producto

El sistema soporta múltiples reglas para el mismo producto. Los descuentos se suman:

```typescript
MEEBIT_QUANTITY_DISCOUNT: {
  productCode: ProductCode.MEEBIT,
  apply: (quantity: number, price: number): number => {
    if (quantity < 5) return 0;
    return -(quantity * price * 0.1);  // 10% de descuento
  },
},
MEEBIT_FIXED_DISCOUNT: {
  productCode: ProductCode.MEEBIT,
  apply: (quantity: number, price: number): number => {
    if (quantity < 10) return 0;
    return -5;  // Descuento fijo de 5 ETH
  },
},
```

### 4. Reglas personalizadas en runtime

También puedes crear reglas personalizadas pasándolas al constructor de `PricingService`:

```typescript
const customRules = {
  MY_RULE: {
    productCode: ProductCode.APE,
    apply: (quantity: number, price: number): number => {
      // Tu lógica personalizada
      return -10;
    },
  },
};

const pricingService = new PricingService(customRules);
```

### Estructura de archivos de reglas

```
src/
  constants/
    pricing-rules.ts       # Reglas por defecto
  types/
    pricing-rule.interface.ts  # Interfaz PricingRule
  pricing/
    pricing.service.ts     # Servicio que aplica las reglas
```

### Notas importantes

- La función `apply` recibe la **cantidad total** y el **precio unitario**
- Debe retornar un número negativo que representa el descuento total
- Retornar `0` si la regla no aplica
- Las reglas se ejecutan para cada producto y sus descuentos se suman
- Los precios se obtienen de `ProductService` que simula una llamada a API externa

## Estructura del proyecto

```
src/
  cart/              # Gestión de carritos
  checkout/          # Lógica de checkout y controlador
  common/
    exceptions/      # Excepciones personalizadas
  constants/         # Constantes (precios, códigos, reglas, moneda)
  pricing/           # Servicio de reglas de descuento
  product/           # Servicio de productos y precios
  types/             # Interfaces y tipos compartidos
test/
  checkout.e2e-spec.ts  # Tests end-to-end
```

## Tecnologías utilizadas

- **NestJS** - Framework de Node.js
- **TypeScript** - Lenguaje de programación
- **Jest** - Framework de testing
- **Supertest** - Testing de APIs HTTP
- **class-validator** - Validación de DTOs

## Validación y manejo de errores

- Los DTOs se validan automáticamente con `class-validator`
- Se retornan códigos HTTP apropiados:
  - `400 Bad Request` - Producto inválido
  - `404 Not Found` - Carrito no encontrado
  - `500 Internal Server Error` - Error del servidor
