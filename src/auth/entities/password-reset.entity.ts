import { Column, Entity, Index, ManyToOne, type Relation } from 'typeorm';
import { AbstractEntity } from '@/database/abstract-entity.js';
import { User } from '@/users/entities/user.entity.js';

@Entity()
export class PasswordReset extends AbstractEntity {

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @Index()
  public user: Relation<User>;

  @Column({ type: 'char', length: 64, unique: true })
  public tokenHash: string;

  @Column({ type: 'timestamptz' })
  public expiresAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  public usedAt: Date | null;

  public isValid(now: Date): boolean {
    return this.usedAt === null && this.expiresAt > now;
  }
}
