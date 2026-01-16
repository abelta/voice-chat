import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

const classNames = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs))
}

export default classNames
