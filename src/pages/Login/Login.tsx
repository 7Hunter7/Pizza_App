import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import Headling from '../../components/Headling/Headling';
import Input from '../../components/Input/Input';
import styles from './Login.module.scss';
import { useEffect, type FormEvent } from 'react';
import { useDispatch } from 'react-redux';
import { useAppSelector } from '../../store/hooks';
import type { AppDispath } from '../../store/store';
import { login, userActions } from '../../store/user.slice';

// Типизация полей формы
export type LoginForm = {
	email: {
		value: string
	},
	password: {
		value: string
	}
}

export function Login() {
	const navigate = useNavigate();
	const dispatch = useDispatch<AppDispath>();
	const { jwt, loginErrorMessage } = useAppSelector(s => s.user);

	useEffect(() => {
		if(jwt) navigate('/');
	}, [jwt, navigate]); 

	// Получение данных полей формы
	const submit = async(e: FormEvent) => {
		e.preventDefault();
		dispatch(userActions.clearLoginError());
		const target = e.target as typeof e.target & LoginForm;
		const { email, password } = target;
		await sendLogin(email.value, password.value);
	};

	// Отправка запроса на сервер для входа
	const sendLogin = async (email: string, password: string) => {
		dispatch(login({ email, password }));
	};

	return <div className={styles.login}>
		<Headling>Вход</Headling>
		{loginErrorMessage && <div className={styles.error}>Ошибка: {loginErrorMessage}</div>}
		<form className={styles.form} onSubmit={submit}>
			<div className={styles.field}>
				<label htmlFor='email'>Ваш email</label>
				<Input id='email' name='email' placeholder='Email'/>
			</div>
			<div className={styles.field}>
				<label htmlFor='password'>Ваш пароль</label>
				<Input id='password' name='password' type='password' placeholder='Пароль'/>
			</div>
			<Button appearence='big'>Вход</Button>
		</form>
		<div className={styles.links}>
			<p>Нет аккаунта?</p>
			<Link to='/auth/register'>Зарегистрироваться</Link>
		</div>
	</div>;
};