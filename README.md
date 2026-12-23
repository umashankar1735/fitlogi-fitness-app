# FitLogi — Full-Stack Fitness, Nutrition & Progress Tracker

[![Live App](https://img.shields.io/badge/Live_Demo-GitHub_Pages-667eea?style=for-the-badge&logo=github)](https://umashankar1735.github.io/fitlogi-fitness-app/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Optional_MERN-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

Full-stack MERN health & fitness platform combining workout session logging, structured training programs, 6 curated diet plans (60 foods), macronutrient calorie tracking, BMI classification curves, goal setting, and Recharts analytics dashboards.

**Live Application:** [https://umashankar1735.github.io/fitlogi-fitness-app/](https://umashankar1735.github.io/fitlogi-fitness-app/)

---

## Core Modules

- **Exercise Tracker (`/#/exercise`)**: Full CRUD workout logging (`Cardio`, `Strength`, `Flexibility`, `Sports`) with live category filtering and session totals.
- **Nutrition & Diet Plans (`/#/diet`, `/#/diet/plans`)**: 6 curated goal plans (`Fitness`, `GM`, `Strict`, `Night`, `Weight Gain`, `Weight Loss`) totaling 60 categorized meals across Breakfast, Lunch, Dinner, and Snacks.
- **Calorie & Macro Tracker (`/#/calorie-details`)**: Searchable 15-item food catalog with serving multiplier, daily intake log, and Protein/Carbs/Fat totals.
- **Progress Analytics (`/#/progress`)**: Recharts Weekly Workout Duration bar chart, Weekly Calories Burned line chart, streak calculation, and workout log CRUD.
- **Structured Workout Plans (`/#/plans`)**: Category filters (`Strength`, `Cardio`, `Flexibility`), routine previews, and active plan selection.
- **BMI Calculator (`/#/bmi`)**: Metric BMI calculator (`kg/m²`), Chart.js visual distribution pie chart, healthy weight range, and Ponderal Index.
- **Goals, History, Reminders & Auth**: Create/delete fitness targets (`/#/goals`), review unified workout history (`/#/history`), manage weekly workout reminders (`/#/reminders`), and authenticate with JWT + `bcryptjs` (`/#/login`, demo account: `demo@fitlogi.app` / `fitlogi123`).

---

## Architecture & Lifetime Free Hosting

- **Frontend (`public/fitlogi-frontend`)**: React 18 SPA using `HashRouter`, Recharts, Chart.js, and relative asset resolution (`homepage: "."`), deployed to **GitHub Pages** for free lifetime static hosting with automatic local persistence fallback if the API is waking from cold start.
- **Backend (`server/`)**: Express 5 REST API with dual-mode persistence:
  - Uses **MongoDB (Mongoose ODM)** automatically whenever `MONGO_URI` is provided and reachable.
  - Falls back automatically to an **embedded pre-seeded runtime store** (`server/store/fitlogiStore.js`) when `MONGO_URI` is unset so deployments remain fast and functional without idle database pauses.
- **Render Blueprint (`render.yaml`)**: Pre-configured for Render Free Node deployment with `/health` check and auto-generated `JWT_SECRET`.

### API Endpoints

| Route | Methods | Purpose |
| :--- | :--- | :--- |
| `/health` | `GET` | Service status, active DB mode, and entity counts |
| `/api/exercises/user/:userId` | `GET` | Fetch user exercises sorted newest-first |
| `/api/exercises`, `/api/exercises/:id` | `POST`, `PUT`, `DELETE` | Create, update, or remove exercise entries |
| `/api/workout-plans`, `/api/plans` | `GET`, `POST`, `DELETE` | List, create, and delete structured workout plans |
| `/api/foods`, `/api/foods/:goal` | `GET` | List macro foods (`Calorie Tracker`) or meals by diet plan |
| `/api/progress/progress/:userId` | `GET` | Fetch weekly workouts and chart analytics |
| `/api/progress/log`, `/api/progress/log/:id` | `POST`, `DELETE` | Log or delete workout sessions |
| `/api/goals`, `/api/goals/:id` | `GET`, `POST`, `DELETE` | Read, create, and delete fitness goals |
| `/api/bmi`, `/api/reminders/:userId` | `GET`, `POST`, `PUT`, `DELETE` | BMI records and workout reminders |
| `/api/auth/register`, `/api/auth/login` | `POST` | JWT authentication (`bcryptjs` password hashing) |

---

## Local Development

```bash
# 1. Install backend & frontend dependencies
npm --prefix server install
npm --prefix public/fitlogi-frontend install

# 2. Start Express API (uses .env MONGO_URI if available, or embedded seeded store)
npm start

# 3. In a second terminal, start React frontend
npm run start:client
```

---

## License

MIT License — Created by **K. Sai Uma Shankar**.
