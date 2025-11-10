import { v4 as uuid } from 'uuid';
import {
  createUser,
  findUserById,
  listUsers,
  updateUserRole,
  findUserByEmail,
} from '../repositories/userRepository.js';
import { hashPassword } from '../utils/password.js';

export async function getAllUsers() {
  return listUsers();
}

export async function getUserProfile(id: string) {
  const user = await findUserById(id);
  if (!user) {
    throw Object.assign(new Error('المستخدم غير موجود.'), { status: 404 });
  }
  const { password_hash, ...rest } = user;
  return rest;
}

export async function createNewUser(data: { name: string; email: string; password: string; role: 'admin' | 'user' }) {
  const existing = await findUserByEmail(data.email);
  if (existing) {
    throw Object.assign(new Error('هذا البريد مستخدم بالفعل.'), { status: 409 });
  }

  const passwordHash = await hashPassword(data.password);
  const id = uuid();
  await createUser({
    id,
    name: data.name,
    email: data.email,
    passwordHash,
    role: data.role,
  });
  return id;
}

export async function updateUserRoleById(id: string, role: 'admin' | 'user') {
  await updateUserRole(id, role);
}

