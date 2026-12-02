import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { createHash, randomUUID } from 'node:crypto';
import type { UserDocument } from '../users/user.schema';
import { UsersService } from '../users/users.service';
import { LoginDto, SignupDto } from './dto/auth.dto';

export interface TokenPair { accessToken: string; refreshToken: string }

@Injectable()
export class AuthService {
  constructor(private readonly users: UsersService, private readonly jwt: JwtService, private readonly config: ConfigService) {}
  async signup(dto: SignupDto) { try { if (await this.users.findByEmail(dto.email)) throw new ConflictException({ message: 'Email is already registered', code: 'EMAIL_EXISTS' }); const passwordHash = await bcrypt.hash(dto.password, this.config.get<number>('BCRYPT_COST') ?? 12); const user = await this.users.create({ name: dto.name, email: dto.email.toLowerCase(), passwordHash }); return { user: this.publicUser(user), tokens: await this.issue(user) }; } catch (error) { throw error; } }
  async login(dto: LoginDto) { try { const user = await this.users.findByEmail(dto.email, true); if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException({ message: 'Invalid email or password', code: 'INVALID_CREDENTIALS' }); return { user: this.publicUser(user), tokens: await this.issue(user) }; } catch (error) { throw error; } }
  async refresh(raw: string): Promise<TokenPair> { try { const payload = await this.jwt.verifyAsync<{ sub: string; family: string }>(raw, { secret: this.config.getOrThrow('JWT_REFRESH_SECRET') }); const user = await this.users.findById(payload.sub, true); const tokenHash = createHash('sha256').update(raw).digest('hex'); const session = user?.refreshSessions.find((item) => item.family === payload.family); if (!user || !session || session.tokenHash !== tokenHash) { if (user) { user.refreshSessions = user.refreshSessions.filter((item) => item.family !== payload.family); await user.save(); } throw new UnauthorizedException({ message: 'Session expired', code: 'REFRESH_REUSE' }); } return await this.issue(user, payload.family); } catch (error) { if (error instanceof UnauthorizedException) throw error; throw new UnauthorizedException({ message: 'Session expired', code: 'INVALID_REFRESH' }); } }
  async logout(userId: string, raw?: string): Promise<void> { try { const user = await this.users.findById(userId, true); if (!user) return; if (!raw) user.refreshSessions = []; else { const hash = createHash('sha256').update(raw).digest('hex'); user.refreshSessions = user.refreshSessions.filter((item) => item.tokenHash !== hash); } await user.save(); } catch (error) { throw error; } }
  private async issue(user: UserDocument, family: string = randomUUID()): Promise<TokenPair> { const accessToken = await this.jwt.signAsync({ sub: user.id, role: user.role }, { secret: this.config.getOrThrow('JWT_ACCESS_SECRET'), expiresIn: '15m' }); const refreshToken = await this.jwt.signAsync({ sub: user.id, family }, { secret: this.config.getOrThrow('JWT_REFRESH_SECRET'), expiresIn: '7d' }); user.refreshSessions = user.refreshSessions.filter((item) => item.family !== family); user.refreshSessions.push({ family, tokenHash: createHash('sha256').update(refreshToken).digest('hex'), expiresAt: new Date(Date.now() + 7 * 86_400_000) }); await user.save(); return { accessToken, refreshToken }; }
  publicUser(user: UserDocument) { return { id: user.id, name: user.name, email: user.email, role: user.role, reviewsToday: user.reviewsToday, dailyLimit: user.dailyLimit }; }
}
