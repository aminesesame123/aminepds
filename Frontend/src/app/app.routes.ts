import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Dashboard } from './pages/dashboard/dashboard';
import { Appointments } from './pages/appointments/appointments';

export const routes: Routes = [
    { path: '', component: Home },
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'dashboard', component: Dashboard },
    { path: 'admin/dashboard', component: Dashboard },
    { path: 'doctor/dashboard', component: Dashboard },
    { path: 'patient/dashboard', component: Dashboard },
    { path: 'appointments', component: Appointments },
    { path: '**', redirectTo: '' }
];
