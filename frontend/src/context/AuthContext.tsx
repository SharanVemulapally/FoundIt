import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_USERS } from '../services/mockData';
import { apiClient } from '../services/api';
import type { User, UserRole } from '../types';

interface LoginInput { username: string; password: string; rememberMe?: boolean }
interface RegisterInput { username: string; email: string; fullName?: string; password: string }
interface AuthContextValue {
  user: User | null; isAuthenticated: boolean; isDemoMode: boolean;
  login: (input: LoginInput) => Promise<{ ok: boolean; user?: User; error?: string }>;
  loginAsDemo: (role: UserRole) => Promise<User>;
  register: (input: RegisterInput) => Promise<{ ok: boolean; user?: User; error?: string }>;
  logout: () => void; updateProfile: (patch: Partial<User>) => void;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
}
const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const AUTH_STORAGE_KEY = 'foundit_user_v1';
const TOKEN_KEY = 'foundit_auth_token';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === 'undefined') return null;
    try { const raw=localStorage.getItem(AUTH_STORAGE_KEY)||sessionStorage.getItem(AUTH_STORAGE_KEY); return raw?JSON.parse(raw) as User:null; } catch { return null; }
  });
  const [isDemoMode, setIsDemoMode] = useState(() => !localStorage.getItem(TOKEN_KEY));
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    apiClient.get('/api/users/profile/').then(r=>setUser(r.data)).catch(()=>{
      localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(AUTH_STORAGE_KEY); setUser(null); setIsDemoMode(true);
    });
  }, []);
  const persistUser=(next:User|null, remember=true)=>{
    setUser(next);
    if (!next) { localStorage.removeItem(AUTH_STORAGE_KEY); sessionStorage.removeItem(AUTH_STORAGE_KEY); localStorage.removeItem(TOKEN_KEY); return; }
    if (remember) { localStorage.setItem(AUTH_STORAGE_KEY,JSON.stringify(next)); sessionStorage.removeItem(AUTH_STORAGE_KEY); }
    else { sessionStorage.setItem(AUTH_STORAGE_KEY,JSON.stringify(next)); localStorage.removeItem(AUTH_STORAGE_KEY); }
  };
  const login=async ({username,password,rememberMe=true}:LoginInput)=>{
    if(!username.trim()||!password) return {ok:false,error:'Please enter both username and password.'};
    try {
      const response=await apiClient.post('/api/users/login/',{username:username.trim(),password});
      localStorage.setItem(TOKEN_KEY,response.data.token); setIsDemoMode(false); persistUser(response.data.user,rememberMe);
      return {ok:true,user:response.data.user as User};
    } catch(error:any) {
      if(error?.response) return {ok:false,error:error.response.data?.detail||'Invalid username/email or password.'};
      const key=username.trim().toLowerCase();
      if((['maya.lin','student','maya.lin@campus.edu'].includes(key)||['desk.admin','admin','lostandfound@campus.edu'].includes(key))&&password.length>=4){
        const demo=DEMO_USERS[key==='desk.admin'||key==='admin'||key==='lostandfound@campus.edu'?'admin':'student']; setIsDemoMode(true); persistUser(demo,rememberMe); return {ok:true,user:demo};
      }
      return {ok:false,error:'Backend is unavailable. Start the Django server or use the demo account.'};
    }
  };
  const loginAsDemo=async(role:UserRole)=>{const demo=DEMO_USERS[role];setIsDemoMode(true);persistUser(demo,true);return demo;};
  const register=async({username,email,fullName,password}:RegisterInput)=>{
    try {
      const response=await apiClient.post('/api/users/register/',{username,email,fullName,password});
      localStorage.setItem(TOKEN_KEY,response.data.token);setIsDemoMode(false);persistUser(response.data.user,true);return {ok:true,user:response.data.user as User};
    } catch(error:any) {
      const data=error?.response?.data;
      if(data) return {ok:false,error:Object.values(data).flat().join(' ')};
      return {ok:false,error:'Cannot connect to the backend. Please start the Django server and try again.'};
    }
  };
  const logout=()=>persistUser(null);
  const updateProfile=(patch:Partial<User>)=>{
    if(!user)return; const {role:_role,id:_id,...safePatch}=patch; const updated={...user,...safePatch};persistUser(updated,true);
    if(!isDemoMode) apiClient.patch('/api/users/profile/',{email:updated.email,first_name:updated.fullName}).catch(()=>{});
  };
  const updatePassword=async(currentPassword:string,newPassword:string)=>{
    if(newPassword.length<8)return {ok:false,error:'New password must be at least 8 characters long.'};
    if(isDemoMode)return {ok:false,error:'Password changes require a connected backend account.'};
    try{const response=await apiClient.post('/api/users/password/',{currentPassword,newPassword});if(response.data?.token)localStorage.setItem(TOKEN_KEY,response.data.token);return {ok:true};}
    catch{return {ok:false,error:'Unable to update password. Check your current password and try again.'};}
  };
  return <AuthContext.Provider value={{user,isAuthenticated:Boolean(user),isDemoMode,login,loginAsDemo,register,logout,updateProfile,updatePassword}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const ctx=useContext(AuthContext);if(!ctx)throw new Error('useAuth must be used within AuthProvider');return ctx;}
