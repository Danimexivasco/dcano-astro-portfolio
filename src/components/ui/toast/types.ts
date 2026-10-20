export type ToastProps = {
	class?: string;
};

export type ToastController = {
	show: (message: string) => void;
	hide: () => void;
	destroy: () => void;
};
