export interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
  description: string;
  image: string;
  createdAt: Date;
}

export interface Review {
  name: string;
  comment: string;
  date: Date;
}
