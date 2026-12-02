import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import path from 'path';
import passport from 'passport';
import './config/passport';
import { config } from './config';
import { errorHandler, notFound } from './middlewares/errorMiddleware';

// Import routes
import roomTypeRoutes from './routes/roomTypeRoute';
import roomRoutes from './routes/roomRoute';
import bookingRoutes from './routes/bookingRoute';
import paymentRoutes from './routes/paymentRoute';
import offlineReservationRoutes from './routes/offlineReservationRoute';
import serviceCategoryRoutes from './routes/serviceCategoryRoute';
import serviceOrderRoutes from './routes/serviceOrderRoute';
import frontofficeRoutes from './routes/frontofficeRoute';
import housekeepingRoutes from './routes/housekeepingRoute';
import reviewRoutes from './routes/reviewRoute';
import guestRoutes from './routes/guestRoute';
import authRoutes from './routes/authRoute';
import adminAuthRoutes from './routes/adminAuthRoute';
import staffRoutes from './routes/staffRoute';
import checkInOutRoutes from './routes/checkInOutRoute';
import extraServiceRoutes from './routes/extraServiceRoute';
import galleryRoutes from './routes/galleryRoute';
import couponRoutes from './routes/couponRoute';
import financialRoutes from './routes/financialRoute';
import accountingRoutes from './routes/accountingRoute';
import crmRoutes from './routes/crmRoute';
import rateRoutes from './routes/rateRoute';
// import facilityRoutes from './routes/facilityRoute';
// import facilityRoutes from './routes/facilityRoute';

const app: Express = express();

if (config.isProduction) {
  app.set('trust proxy', 1);
}

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors({
  origin: config.corsOrigin,
  credentials: true,
}));

// Compression middleware
app.use(compression());

// Logging middleware
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(passport.initialize());

// Static files
const uploadsPath = path.join(process.cwd(), config.uploadDir);
console.log('Serving static files from:', uploadsPath);
app.use('/uploads', express.static(uploadsPath));

// Root route
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    message: 'Welcome to the HOTELPMS API',
    status: 'running',
    docs: '/api' // Or wherever documentation might be
  });
});

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API Routes
app.use('/api/room-types', roomTypeRoutes);
app.use('/api/rooms', roomRoutes as any);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/offline-reservations', offlineReservationRoutes);
app.use('/api/service-categories', serviceCategoryRoutes);
app.use('/api/service-orders', serviceOrderRoutes);
app.use('/api/frontoffice', frontofficeRoutes);
app.use('/api/frontoffice', checkInOutRoutes);
app.use('/api/housekeeping', housekeepingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/guests', guestRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/staff', staffRoutes);
app.use('/api/extra-services', extraServiceRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/financials', financialRoutes);
app.use('/api/accounting', accountingRoutes);
app.use('/api/crm', crmRoutes);
app.use('/api/rates', rateRoutes);
// app.use('/api/facilities', facilityRoutes);
// app.use('/api/facilities', facilityRoutes);

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;