import catalogue from '../server/catalogue.json';
import {createHandler} from './handler.mjs';
export default {fetch:createHandler(catalogue)};
