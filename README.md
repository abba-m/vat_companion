# VAT Companion API

A RESTful API for managing VAT (Value Added Tax) calculations for sales and purchases.

## Project Structure

```
vat_companion/
├── src/
│   ├── config/
│   │   ├── database.ts      # Sequelize database configuration
│   │   └── vat.ts            # VAT rate configuration (defaults to 7.5%)
│   ├── controllers/
│   │   └── controller.ts     # Business logic for routes
│   ├── interfaces/
│   │   └── schema.ts         # Zod validation schemas
│   ├── models/
│   │   ├── Sale.ts           # Sale Sequelize model
│   │   ├── Purchase.ts       # Purchase Sequelize model
│   │   └── index.ts          # Model exports
│   ├── routes/
│   │   └── routes.ts         # Express route definitions
│   ├── utils/
│   │   ├── index.ts          # Utility functions and response classes
│   │   └── logger.ts         # Logging utilities
│   ├── __tests__/
│   │   ├── setup.ts          # Jest test setup
│   │   └── controllers.test.ts # Controller tests
│   ├── app.ts                # Express app configuration
│   └── main.ts               # Application entry point
├── jest.config.js            # Jest configuration
├── package.json
└── tsconfig.json
```

## Setup

### Prerequisites

- Node.js (v18 or higher)
- Yarn package manager

### Installation

1. Install dependencies:
```bash
yarn install
```

2. Set environment variables (optional):
```bash
# .env file
PORT=3000
VAT_RATE=7.5  # Optional, defaults to 7.5%
```

3. Build the project:
```bash
yarn build
```

4. Run the development server:
```bash
yarn dev
```

The API will be available at `http://localhost:3000`

## API Endpoints

### GET /sales
Get all sales records.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "itemName": "Product Name",
      "amount": 100,
      "vatAmount": 7.5,
      "totalAmount": 107.5,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

**Note:** Results are ordered by creation date (newest first).

### POST /sale
Create a new sale record.

**Request Body:**
```json
{
  "itemName": "Product Name",
  "amount": 100,
  "taxable": true
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "itemName": "Product Name",
    "amount": 100,
    "vatAmount": 7.5,
    "totalAmount": 107.5
  }
}
```

### DELETE /sale
Delete a sale record by ID.

**Query Parameters:**
- `id` (required): Sale ID

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Sale deleted successfully"
  }
}
```

### GET /purchases
Get all purchase records.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "itemName": "Product Name",
      "amount": 200,
      "vatAmount": 15,
      "totalAmount": 215,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

**Note:** Results are ordered by creation date (newest first).

### POST /purchase
Create a new purchase record.

**Request Body:**
```json
{
  "itemName": "Product Name",
  "amount": 200,
  "taxable": true
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "itemName": "Product Name",
    "amount": 200,
    "vatAmount": 15,
    "totalAmount": 215
  }
}
```

### DELETE /purchase
Delete a purchase record by ID.

**Query Parameters:**
- `id` (required): Purchase ID

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Purchase deleted successfully"
  }
}
```

### GET /account
Get VAT account summary.

**Response:**
```json
{
  "success": true,
  "data": {
    "outputTax": 15.0,
    "inputTax": 7.5,
    "payableTax": 7.5,
    "salesCount": 2,
    "purchasesCount": 1
  }
}
```

**Note:** 
- Sales VAT = Output Tax
- Purchase VAT = Input Tax
- Payable Tax = Output Tax - Input Tax

### GET /reset
Reset the database (clears all sales and purchases).

## Testing

Run tests:
```bash
yarn test
```

Run tests in watch mode:
```bash
yarn test:watch
```

Run tests with coverage:
```bash
yarn test:coverage
```

## Database

The application uses SQLite with Sequelize ORM. The database file (`dev.sqlite`) is created automatically in the project root on first run.

## VAT Calculation

- VAT rate defaults to 7.5% but can be configured via `VAT_RATE` environment variable
- For taxable items: `vatAmount = amount * (vatRate / 100)`
- For non-taxable items: `vatAmount = 0`
- `totalAmount = amount + vatAmount`

