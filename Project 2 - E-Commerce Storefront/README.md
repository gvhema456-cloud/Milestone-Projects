**LAVENDER LANE - E-COMMERCE STOREFRONT**

 ~ *A simple, responsive, and interactive online shopping experience*

A responsive e-commerce web application built using React and the Fake Store API. Lavender Lane provides a simple and user-friendly shopping experience where users can explore products, view product information, manage their cart, and save their favourite items to a wishlist.

## Project Overview

Lavender Lane is designed to demonstrate the development of a modern e-commerce storefront using React functional components and hooks. The application retrieves real-time product information from the Fake Store API and provides interactive shopping features through a clean, responsive interface.

## Key Features

- **Product Listing:** Displays products fetched dynamically from the Fake Store API.
- **Search:** Find products using their names.
- **Category Filtering:** Browse products based on categories.
- **Sorting:** Arrange products based on price and rating.
- **Product Details:** View individual product information.
- **Shopping Cart:** Add products, change quantities, remove items, and view the total price.
- **Wishlist:** Save favourite products, view saved items, remove them, and add them to the cart.
- **Currency Display:** Product prices are displayed in Indian Rupees (INR).
- **Dark Mode:** Switch between light and dark themes.
- **Data Persistence:** Cart, wishlist, and theme preferences are maintained using browser local storage.
- **Responsive Design:** Interface adapts to desktop, tablet, and mobile screens.
- **Loading and Error Handling:** Displays appropriate loading indicators and error messages when retrieving product data.


## API Integration

Product information is retrieved from the Fake Store API.

API endpoints:
- Products: https://fakestoreapi.com/products
- Categories: https://fakestoreapi.com/products/categories
- Individual Product: https://fakestoreapi.com/products/{id}

The application uses fetched API data instead of manually hard-coded product listings.

## Installation and Setup

Follow these steps to run the project locally.

**1. Clone the repository**

```bash
git clone YOUR_REPOSITORY_URL
```

**2. Navigate to the project directory**

```bash
cd "Project 2 - E-Commerce Storefront"
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open the local URL**

Open the URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

## Project Structure

```text
Project 2 - E-Commerce Storefront/
│
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   ├── ProductCard.jsx
│   │   ├── Loading.jsx
│   │   └── ErrorState.jsx
│   │
│   ├── context/
│   │   └── StoreContext.jsx
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── ProductDetails.jsx
│   │   ├── Cart.jsx
│   │   ├── Wishlist.jsx
│   │   └── NotFound.jsx
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── utils/
│   │   └── format.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
└── README.md
```

## Future Enhancements

- User authentication and individual customer accounts.
- Integration of a secure online payment gateway.
- Order history and order tracking.
- Backend database integration.
- Product reviews and ratings.

## AI Tool Disclosure

AI tools were used for development guidance, troubleshooting, and documentation assistance. The application was reviewed, tested, and refined as part of the project development process.

