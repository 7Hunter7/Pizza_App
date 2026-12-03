import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { loadState } from './storage';
import axios, { AxiosError } from 'axios';
import { PREFIX } from '../helpers/API';
import type { LoginResponse } from '../interfaces/auth.interface';
import type { Profile } from '../interfaces/user.interface';
import type { RootStore } from './store';

export const JWT_PERSISTENT_STATE = 'userData';

export interface UserPersistentState {
  jwt: string | null;
}

export interface UserState {
  jwt: string | null;
  loginErrorMessage?: string;
  registerErrorMessage?: string;
  profile?: Profile;
};

// Начальное состояние
const initialState: UserState = {
	jwt: loadState<UserPersistentState>(JWT_PERSISTENT_STATE)?.jwt ?? null
};

// Вход пользователя
export const login  = createAsyncThunk<LoginResponse, {email: string, password: string}, {rejectValue: string}>('user/login',
	async (params, thunkApi) => {
		try {
			// Запрос на сервер с данными из полей формы
			const { data } = await axios.post<LoginResponse>(`${PREFIX}/auth/login`, {
				email: params.email,
				password: params.password
			});
			return data;
		} catch(err) {
			// rejectWithValue передаёт текст сервера в action.payload,
			// иначе в UI попадал бы общий "Rejected" вместо причины отказа
			if (err instanceof AxiosError) {
				return thunkApi.rejectWithValue(err.response?.data.message ?? err.message);
			}
			return thunkApi.rejectWithValue('Не удалось выполнить вход');
		}
	}
);

// Регистрация пользователя
export const register  = createAsyncThunk<LoginResponse, {name: string, email: string, password: string}, {rejectValue: string}>('user/register',
	async (params, thunkApi) => {
		try {
			// Запрос на сервер с данными из полей формы
			const { data } = await axios.post<LoginResponse>(`${PREFIX}/auth/register`, {
				name: params.name,
				email: params.email,
				password: params.password
			});
			return data;
		} catch(err) {
			if (err instanceof AxiosError) {
				return thunkApi.rejectWithValue(err.response?.data.message ?? err.message);
			}
			return thunkApi.rejectWithValue('Не удалось зарегистрироваться');
		}
	}
);

// Получение профиля пользователя
export const getProfile  = createAsyncThunk<Profile, void, {state: RootStore}>('user/profile',
	async ( _, thunkApi) => {
		const jwt = thunkApi.getState().user.jwt;
		// Запрос на сервер для получения профиля пользователя
		const { data } = await axios.get<Profile>(`${PREFIX}/user/profile`, {
			headers: {
				Authorization: `Bearer ${jwt}`
			}
		});
		return data;
	}
);

export const userSlice = createSlice({
	name: 'user',
	initialState,
	reducers: {
		logout: (state) => {
			state.jwt = null;
		}, 
		clearLoginError: (state) => {
			state.loginErrorMessage = undefined;
		},
		clearRegisterError: (state) => {
			state.registerErrorMessage = undefined;
		}
	},
	// Обработка состояний
	extraReducers: (builder) =>  {
		builder.addCase(login.fulfilled, (state, action) => {
			if (!action.payload) return;
			state.jwt = action.payload.access_token;
		});
		builder.addCase(login.rejected, (state, action) => {
			state.loginErrorMessage = action.payload ?? action.error.message;
		});

		builder.addCase(getProfile.fulfilled, (state, action) => {
			state.profile = action.payload;
		});

		builder.addCase(register.fulfilled, (state, action) => {
			if (!action.payload) return;
			state.jwt = action.payload.access_token;
		});
		builder.addCase(register.rejected, (state, action) => {
			state.registerErrorMessage = action.payload ?? action.error.message;
		});
	} 
}); 

export default userSlice.reducer;
export const userActions = userSlice.actions;