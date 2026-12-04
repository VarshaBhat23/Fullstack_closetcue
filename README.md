# ClosetCue — Smart Digital Wardrobe Organizer

ClosetCue is a full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** web application designed to help users organize their personal wardrobe, upload clothing photos, mix and match pieces into outfits, and manage their saved outfit collection.

---

## 1. What ClosetCue Does

- **Authentication**: Register, Login, **Continue with Google**, JWT-protected routes, per-user wardrobe & outfits in MongoDB, and Logout across all pages.
- **Dashboard**: Displays live wardrobe statistics from MongoDB (total clothes, total saved outfits, tops, bottoms, other categories, category breakdown) and recently added clothing items.
- **My Wardrobe & Wardrobe Management**: Add new clothing items with local image uploads, search clothes by name, filter by category or occasion, edit item details, and delete items with a confirmation dialog.
- **Outfit Creator**: Manually pair a Top and a Bottom (plus optional Footwear and Accessories) with a live visual outfit preview, name the outfit, select an occasion, and save it to MongoDB.
- **Outfit Collection**: View all saved outfits in a responsive grid, inspect individual items in an outfit modal, filter by occasion, and delete saved outfits.

---

## 2. Technologies Used

- **Frontend**: React.js (JavaScript/JSX) with Vite, React Router DOM, Axios, Lucide React, CSS
- **Backend**: Node.js, Express.js, Multer (for local image uploads), bcryptjs, jsonwebtoken, google-auth-library, dotenv, CORS, Nodemon
- **Database**: MongoDB Atlas with Mongoose ODM (database name: `closetcue`)
- **API Testing**: Postman

---

## 3. Project Folder Structure

```text
Cloosetcue/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ClothingCard.jsx
│   │   │   ├── ClothingFormModal.jsx
│   │   │   ├── ClothingImage.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── OutfitCard.jsx
│   │   │   ├── OutfitDetailModal.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── Toast.jsx
│   │   ├── constants/
│   │   │   └── wardrobeOptions.js
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── OutfitCollection.jsx
│   │   │   ├── OutfitCreator.jsx
│   │   │   └── Wardrobe.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── clothingController.js
│   │   ├── dashboardController.js
│   │   └── outfitController.js
│   ├── middleware/
│   │   └── upload.js
│   ├── models/
│   │   ├── Clothing.js
│   │   └── Outfit.js
│   ├── routes/
│   │   ├── clothingRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── outfitRoutes.js
│   ├── uploads/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## 4. How to Configure MongoDB Atlas

1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free M0 Cluster (if you do not already have one).
3. Go to **Database Access** → **Add New Database User**, create a username and password, and give the user **Read and write to any database** permission.
4. Go to **Network Access** → **Add IP Address** → click **Allow Access from Anywhere** (`0.0.0.0/0`) for easy local testing.
5. Go to **Database** → click **Connect** on your cluster → choose **Drivers** (Node.js) → copy your connection string, for example:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/closetcue?retryWrites=true&w=majority
   ```
   *(ClosetCue also specifies `dbName: 'closetcue'` in `server/config/db.js`, so it always uses the `closetcue` database.)*

---

## 5. How to Create the `.env` File

Inside the `server/` folder, there is already a `.env` file (and a `.env.example` template).

Open `server/.env` and replace the placeholder with your actual MongoDB Atlas connection string:

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/closetcue?retryWrites=true&w=majority
PORT=5000
JWT_SECRET=your_jwt_secret_key
GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

For **Continue with Google** (optional):
1. Go to [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth client ID** (Web application).
2. Add `http://localhost:5173` under **Authorized JavaScript origins**.
3. Copy the Client ID into `server/.env` (`GOOGLE_CLIENT_ID=...`) and restart the backend server (the frontend reads it automatically from `/api/auth/config`).

> **Important:** If your password contains special characters like `@`, `#`, or `$`, URL-encode them (e.g., `@` becomes `%40`). Never commit `server/.env` to a public GitHub repository.

---

## 6. How to Install Dependencies

Open two terminals in VS Code:

**Backend:**
```bash
cd server
npm install
```

**Frontend:**
```bash
cd client
npm install
```

---

## 7. How to Start the Frontend and Backend

Run the backend and frontend in two separate terminals:

**Terminal 1 — Start Backend (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Terminal 2 — Start Frontend (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

Open your browser and visit **http://localhost:5173**.

---

## 8. How to Test the API Using Postman

Make sure the backend server is running on `http://localhost:5000` and MongoDB Atlas is connected.

### Health Check
- **GET** `http://localhost:5000/api/health`

### Authentication Endpoints
1. **Register a New User**
   - **POST** `http://localhost:5000/api/auth/register`
   - Body → **raw (JSON)**:
     ```json
     {
       "name": "Varsha Bhat",
       "email": "varsha@example.com",
       "password": "password123"
     }
     ```
2. **Log In**
   - **POST** `http://localhost:5000/api/auth/login`
   - Body → **raw (JSON)** with `email` and `password`. Copy the returned `token`.
3. **Current User**
   - **GET** `http://localhost:5000/api/auth/me`
   - Header: `Authorization: Bearer <your_token>`

> **Note:** All `/api/clothes`, `/api/outfits`, and `/api/dashboard` endpoints require the `Authorization: Bearer <your_token>` header in Postman.

### Clothing Endpoints
1. **Get All Clothes**
   - **GET** `http://localhost:5000/api/clothes`
   - Optional query params: `?category=Tops&search=shirt`
2. **Add a Clothing Item (with Image Upload)**
   - **POST** `http://localhost:5000/api/clothes`
   - Body → **form-data**:
     - `name` (Text): `White Linen Shirt`
     - `category` (Text): `Tops`
     - `color` (Text): `White`
     - `occasion` (Text): `College`
     - `image` (File): choose an image from your computer
3. **Get Single Clothing Item**
   - **GET** `http://localhost:5000/api/clothes/<clothing_id>`
4. **Update a Clothing Item**
   - **PUT** `http://localhost:5000/api/clothes/<clothing_id>`
   - Body → **form-data** or **raw JSON** with updated fields (`name`, `category`, `color`, `occasion`, optional `image`).
5. **Delete a Clothing Item**
   - **DELETE** `http://localhost:5000/api/clothes/<clothing_id>`

### Outfit Endpoints
1. **Create an Outfit**
   - **POST** `http://localhost:5000/api/outfits`
   - Body → **raw (JSON)**:
     ```json
     {
       "name": "Campus Smart Casual",
       "occasion": "College",
       "top": "<top_clothing_id>",
       "bottom": "<bottom_clothing_id>",
       "footwear": "<footwear_clothing_id>",
       "accessories": "<accessory_clothing_id>"
     }
     ```
2. **Get All Saved Outfits**
   - **GET** `http://localhost:5000/api/outfits`
3. **Get Single Outfit**
   - **GET** `http://localhost:5000/api/outfits/<outfit_id>`
4. **Delete an Outfit**
   - **DELETE** `http://localhost:5000/api/outfits/<outfit_id>`

### Dashboard Endpoint
- **GET** `http://localhost:5000/api/dashboard`
