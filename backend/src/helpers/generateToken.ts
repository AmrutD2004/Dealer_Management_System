import jwt from 'jsonwebtoken'
import 'dotenv/config'
import { Response } from 'express';
export const generateToken = (payload: {}) => {
    const jwtsecret = process.env.JWT_SECRET;
    if (!jwtsecret) return;
    return jwt.sign(payload, jwtsecret, { expiresIn: '1d' })
}


export const authCookieOptions = (path: string) => ({
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' as const : 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path
})

export const setAuthCookies = (res: Response, token: string | undefined, path: string) => {
    // Remove the previous shared-path cookie during migration so duplicate
    // cookies named "token" cannot make cookie-parser select a stale session.
    res.clearCookie('token', authCookieOptions('/api'))
    res.cookie('token', token, {
        ...authCookieOptions(path),
        maxAge : 24 * 60 * 60 *1000
    })
}
