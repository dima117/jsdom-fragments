import { describe } from 'node:test';
import { ensure, normalizeText } from './utils';

describe('Вспомогательные функции', () => {
    describe('normalizeText', () => {
        test('преобразует `null` в пустую строку', () => {
            const result = normalizeText(null);

            expect(result).toBe('');
        });

        test('преобразует `undefined` в пустую строку', () => {
            const result = normalizeText(undefined);

            expect(result).toBe('');
        });

        test('заменяет неразрывные пробелы `&nbsp;` на обычные', () => {
            const result = normalizeText('основан в\u00A01982\u00A0году');

            expect(result).toBe('основан в 1982 году');
        });

        test('обрезает пустые символы по краям', () => {
            const result = normalizeText(' test 1\n\n\n');

            expect(result).toBe('test 1');
        });
    });

    describe('ensure', () => {
        test('возвращает исходный объект', () => {
            const result = ensure(123);

            expect(result).toBe(123);
        });

        test('если передан null, возвращает null', () => {
            const result = ensure(null);

            expect(result).toBeNull();
        });

        test('если передан undefined, генерирует ошибку', () => {
            expect(() => ensure(undefined)).toThrow('Required object is not defined')
        });

        test('если передан текст ошибки, то он используется для генерации ошибки', () => {
            expect(() => ensure(undefined, 'example error message')).toThrow('example error message')
        });
    });
});
