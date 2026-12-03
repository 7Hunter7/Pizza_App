import { useDispatch } from 'react-redux';
import { useAppSelector } from '../../store/hooks';
import Headling from '../../components/Headling/Headling';
import styles from './Cart.module.scss';
import type { AppDispath } from '../../store/store';
import CartItem from '../../components/CartItem/CartItem';
import { useEffect, useRef, useState } from 'react';
import type { Product } from '../../interfaces/product.interface';
import axios, { AxiosError } from 'axios';
import { PREFIX } from '../../helpers/API';
import Button from '../../components/Button/Button';
import { useNavigate } from 'react-router-dom';
import { cartActions } from '../../store/cart.slice';

export function Cart() {
	const [cartProducts, setCartProducts ] = useState<Product[]>([]);
	const [error, setError ] = useState<string>();
	// Ошибка загрузки товаров отдельно от ошибки оформления — иначе причина
	// сбоя выводилась бы рядом с кнопкой «Оформить»
	const [loadError, setLoadError ] = useState<string>();
	const [isSubmitting, setIsSubmitting ] = useState<boolean>(false);
	const items = useAppSelector(s => s.cart.items);
	const jwt = useAppSelector(s => s.user.jwt);
	const navigate = useNavigate();
	const dispatch = useDispatch<AppDispath>();

  
	const DELIVERY = 169;
	const total = items.map(i => {
		const product = cartProducts.find(p => p.id === i.id);
		if(!product) return 0;
		return i.count * product.price;
	}).reduce((acc, i) => acc += i, 0);

	// Отправка запроса на сервер для оформления покупки
	const checkout = async () => {
		try {
			setIsSubmitting(true);
			setError(undefined);
			await axios.post<Product>(`${PREFIX}/order`, {
				products: items
			},{
				headers: {
					Authorization: `Bearer ${jwt}`
				}
			});
			dispatch(cartActions.clean());
			navigate('/success');
		} catch(err) {
			// Сервер может отклонить заказ — пользователь должен увидеть причину,
			// а не остаться на странице с молча неработающей кнопкой
			if (err instanceof AxiosError) {
				setError(err.response?.data.message ?? err.message);
			} else {
				setError('Не удалось оформить заказ');
			}
			console.error('Error: ', err);
		} finally {
			setIsSubmitting(false);
		}
	};

	// Кэш загруженных товаров: без него каждый клик +/- заново запрашивал всю корзину
	const productsCache = useRef(new Map<number, Product>());

	// Функции объявлены внутри эффекта, чтобы зависимость была ровно одна — items.
	// cancelled гасит устаревшие ответы при быстрых кликах +/-.
	useEffect(() => {
		let cancelled = false;
		const syncFromCache = () => setCartProducts(
			items.map(i => productsCache.current.get(i.id)).filter((p): p is Product => Boolean(p))
		);
		const loadAllItems = async () => {
			setLoadError(undefined);
			const missing = items.filter(i => !productsCache.current.has(i.id));
			if (missing.length === 0) {
				syncFromCache();
				return;
			}
			try {
				const loaded = await Promise.all(
					missing.map(async i => (await axios.get<Product>(`${PREFIX}/products/${i.id}`)).data)
				);
				if (cancelled) return;
				loaded.forEach(p => productsCache.current.set(p.id, p));
				syncFromCache();
			} catch(err) {
				// Без catch один упавший GET оставлял корзину пустой с итогом 169 ₽
				if (cancelled) return;
				if (err instanceof AxiosError) {
					setLoadError(err.response?.data.message ?? err.message);
				} else {
					setLoadError('Не удалось загрузить товары корзины');
				}
				console.error('Error: ', err);
			}
		};
		loadAllItems();
		return () => { cancelled = true; };
	}, [items]);

	return ( <>
		<div className={styles.cart}>
			<Headling className={styles.headling}>Корзина</Headling>
			{loadError && <div className={styles.error}>{loadError}</div>}
			{items.map(i => {
				const product = cartProducts.find(p => p.id === i.id);
				if(!product) return;
				return <CartItem key={product.id} count={i.count} {...product}/>;
			})}
		</div>
		<div className={styles.line}>
			<div className={styles.text}>Всего</div>
			<div className={styles.price}>{total}&nbsp;<span>₽</span></div>
		</div>
		<hr className={styles.hr}/>
		<div className={styles.line}>
			<div className={styles.text}>Доставка</div>
			<div className={styles.price}>{DELIVERY}&nbsp;<span>₽</span></div>
		</div>
		<hr className={styles.hr}/>
		<div className={styles.line}>
			<div className={styles.text}>Итог</div>
			<div className={styles.price}>{ total + DELIVERY}&nbsp;<span>₽</span></div>
		</div>
		<div className={styles.checkout}>
			<div className={styles.checkoutInner}>
				{error && <div className={styles.error}>{error}</div>}
				<Button appearence='big' onClick={checkout} disabled={isSubmitting}>
					{isSubmitting ? 'Отправляем...' : 'Оформить'}
				</Button>
			</div>
		</div>
	</>
	);
};