export default {
	devIndicators: false,
	async redirects() {
		return [
			{
				source: "/area/candidatura",
				destination: "/ammissioni",
				permanent: false,
			},
		];
	},
};
