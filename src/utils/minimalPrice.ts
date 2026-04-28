type Params = {
  toMinimum: number;
  price: number;
  packageSize: number;
};

export const getMinimalPrice = (params: Readonly<Params>) => {
  const { toMinimum, price, packageSize } = params;
  return price / (packageSize * toMinimum);
};
