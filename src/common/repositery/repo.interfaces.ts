import mongoose from "mongoose";

export interface IfindOne<T> {
  filter: mongoose.QueryFilter<T>;
  select?: string | string[];
}
export interface IFind<T> {
  filter?: Partial<T> | mongoose.QueryFilter<T>;
  select?: string | string[];
  populate?: string | string[];
}