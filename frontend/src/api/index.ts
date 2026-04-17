import request from '@/utils/request'

/**
 * 登录请求参数
 */
export interface LoginParams {
  username: string // 用户名
  password: string // 密码
}

/**
 * 登录响应数据
 */
export interface LoginResponse {
  token: string // JWT token
  user: {
    id: string
    username: string
    name: string
  }
}

export interface BackendLoginResponseV1 {
  token: string
  user: {
    id: string
    username: string
    name: string
  }
}

export interface BackendLoginResponseV2 {
  userInfo: {
    id: number
    userName: string
    userNickname: string
  }
  token: string
  permissions: string[]
}

/**
 * 用户登录
 * @param params 登录参数
 * @returns 登录响应数据
 */
export function login(params: LoginParams): Promise<LoginResponse> {
  return (request.post('/api/v1/login', params) as unknown as Promise<BackendLoginResponseV1 | BackendLoginResponseV2>).then((data) => {
    if ('user' in data) {
      return {
        token: data.token,
        user: data.user
      }
    }

    return {
      token: data.token,
      user: {
        id: String(data.userInfo?.id ?? ''),
        username: data.userInfo?.userName ?? '',
        name: data.userInfo?.userNickname ?? data.userInfo?.userName ?? ''
      }
    }
  })
}

export function logout(): Promise<null> {
  return request.get('/api/v1/logout')
}
