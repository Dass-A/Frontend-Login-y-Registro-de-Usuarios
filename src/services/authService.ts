/**
 * Archivo: src/services/authService.ts
 * Propósito: Centralizar todas las operaciones relacionadas con autenticación
 *
 * Este servicio encapsula:
 * - Login de usuarios
 * - Registro de nuevos usuarios
 * - Obtener perfil del usuario autenticado
 * - Logout
 */

import api from './api'
import { AxiosError } from 'axios'

/**
 * Interfaces para tipado de datos
 */

/**
 * Datos requeridos para el registro de un usuario
 */
interface RegisterUserDto {
  nombre: string
  apellido: string
  username: string
  email: string
  password: string
}
/**
 * Credenciales de inicio de sesión
 */
interface LoginCredentialsDto {
  email: string
  password: string
}

/**
 * Respuesta esperada del login
 */
interface LoginResponse {
  access_token: string
}

/**
 * Datos del perfil del usuario autenticado
 * (puede ajustarse según tu backend NestJS)
 */
interface UserProfile {
  id?: number | string
  sub?: number | string
  userId?: number | string
  nombre: string
  apellido: string
  username: string
  email: string
}
interface ProfileResponse {
  message: string
  user: UserProfile
}
/**
 * Estructura de respuesta de error del backend
 */
interface AuthErrorResponse {
  message: string
  statusCode?: number
  error?: string
}

/**
 * Servicio de Autenticación
 * Contiene todos los métodos para manejar la autenticación de usuarios
 */
const authService = {
  /**
   * Registrar un nuevo usuario
   * @param userData - Datos del usuario {email, password, name}
   * @returns Promesa con la respuesta del servidor
   */
  async register(userData: RegisterUserDto): Promise<UserProfile> {
    try {
      const response = await api.post<UserProfile>('/auth/register', userData)
      return response.data
    } catch (error) {
      const err = error as AxiosError<AuthErrorResponse>
      // Re-lanzar el error para manejarlo en el componente
      throw err.response?.data || { message: 'Error de conexión' }
    }
  },

  /**
   * Iniciar sesión
   * @param credentials - Credenciales {email, password}
   * @returns Promesa con el token de acceso
   */
  async login(credentials: LoginCredentialsDto): Promise<LoginResponse> {
    try {
      const response = await api.post<LoginResponse>('/auth/login', credentials)

      // Si el login es exitoso, guardar el token
      if (response.data.access_token) {
        localStorage.setItem('access_token', response.data.access_token)
      }

      return response.data
    } catch (error) {
      const err = error as AxiosError<AuthErrorResponse>
      throw err.response?.data || { message: 'Error de conexión' }
    }
  },

  /**
   * Obtener el perfil del usuario autenticado
   * @returns Promesa con los datos del usuario
   */

  async getProfile(): Promise<UserProfile> {
    try {
      const response = await api.get<ProfileResponse>('/auth/profile')
      return response.data.user
    } catch (error) {
      const err = error as AxiosError<AuthErrorResponse>
      throw err.response?.data || { message: 'Error al obtener perfil' }
    }
  },

  /**
   * Cerrar sesión
   * Elimina el token del almacenamiento local
   */
  logout(): void {
    localStorage.removeItem('access_token')
  },

  /**
   * Verificar si hay un usuario autenticado
   * @returns true si existe un token guardado
   */
  isAuthenticated(): boolean {
    return !!localStorage.getItem('access_token')
  },

  /**
   * Obtener el token actual
   * @returns El token o null si no existe
   */
  getToken(): string | null {
    return localStorage.getItem('access_token')
  },
}

export default authService
