

import { unifiedLogin } from "@/api/endpoints";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { AuthContext } from "@/Contexts/AuthContext";
import type { LoginType } from "@/Types/platformUserType";
import { cn, EMAIL_REGEX, getErrorMessage } from "@/lib/utils";
import { Loader2, Moon, Sun } from "lucide-react";
import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import Hashids from "hashids";
export function Login() {
    const navigate = useNavigate()
    const { setIsLoggedIn } = useContext(AuthContext)
    const { theme, setTheme } = useTheme()
    const [loading, setLoading] = useState<boolean>(false)
    const [formData, setFormData] = useState<LoginType>({
        email: '',
        passwordHash: ''
    })
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!EMAIL_REGEX.test(formData.email)) {
            toast.add({ type: 'error', description: 'Please enter a valid email address' })
            return
        }
        setLoading(true)
        try {
            const payload = {
                email: formData.email,
                password: formData.passwordHash
            }
            const data = await unifiedLogin(payload)
            if (data?.success) {
                setIsLoggedIn(true)
                toast.add({
                    type: 'success',
                    description: data?.message
                })
                setFormData({
                    email: '',
                    passwordHash: ''
                })
                if (data?.userType === 'PLATFORM_USER') {
                    setTimeout(() => {
                        navigate('/dashboard')
                    }, 1000)
                }

                if(data?.userType === 'TENANT_USER'){
                    const id = new Hashids(import.meta.env.VITE_HASH_SECRET, 10)
                    const hashTenantId = id.encode(data?.tenantId)
                     if(hashTenantId){
                        setTimeout(() => {
                    navigate(`/tenant/${hashTenantId}/dashboard`)
                }, 10)
                     }

                }

            }
            if (!data?.success) {
                toast.add({
                    type: 'error',
                    description: data?.message
                })
                setFormData({
                    email: '',
                    passwordHash: ''
                })
            }
        } catch (error) {
            console.log(error)
            setFormData({
                email: '',
                passwordHash: ''
            })
            toast.add({
                type: 'error',
                description: getErrorMessage(error)
            })
            setLoading(false)
        } finally {
            setLoading(false)
        }
    }
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name.toLowerCase().includes('email') ? value.toLowerCase() : value }))
    }
    return (
        <div className="flex mx-auto justify-center items-center min-h-screen">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Login to your account</CardTitle>
                    <CardDescription>
                        Enter your email below to login to your account
                    </CardDescription>
                    <CardAction className="flex items-center">
                        <Button variant={'ghost'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun /> : <Moon />}</Button>
                        <Button variant="link" onClick={() => navigate('/signup')}>Sign Up</Button>
                    </CardAction>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <div className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="abc@example.com"
                                    required
                                    pattern={EMAIL_REGEX.source}
                                    title="Enter a valid email address"
                                    autoComplete="email"
                                    autoCapitalize="none"
                                    onChange={handleChange}
                                    value={formData.email}
                                />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="passwordHash"
                                    required
                                    placeholder="••••••••••"
                                    onChange={handleChange}
                                    value={formData.passwordHash}
                                />
                            </div>
                            <Button type="submit" disabled={loading} className={cn(`${loading ? 'flex items-center justify-center gap-2 cursor-not-allowed' : 'cursor-pointer'}w-full`)}>
                                {loading ? <span className="flex items-center gap-2"><Loader2 className="animate-spin" />Logging in...</span> : 'Login'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>

    );
}
