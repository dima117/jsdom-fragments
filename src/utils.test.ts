import {
    normalizeText,
    getText,
    compareString,
    castElement,
    ensure,
    elementIsInTheDocument,
} from './utils';

/**
 * Создаёт DOM-элемент из строки с разметкой и возвращает его.
 */
const htmlToElement = (html: string): Element => {
    const template = document.createElement('template');
    template.innerHTML = html;
    const element = template.content.firstElementChild;

    if (!element) {
        throw new Error(`разметка не содержит элемента: ${html}`);
    }

    return element;
};

beforeEach(() => {
    document.body.innerHTML = '';
});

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

    describe('getText', () => {
        test('возвращает текст элемента из поля `textContent`', () => {
            const element = htmlToElement('<span>привет</span>');

            const result = getText(element);

            expect(result).toBe('привет');
        });

        test('нормализует возвращаемый текст — обрезает пустые символы по краям и заменяет неразрывные пробелы на обычные', () => {
            const element = htmlToElement('<span> основан в&nbsp;1982 </span>');

            const result = getText(element);

            expect(result).toBe('основан в 1982');
        });

        test('для элемента без текстового содержимого возвращает пустую строку', () => {
            const element = htmlToElement('<span></span>');

            const result = getText(element);

            expect(result).toBe('');
        });
    });

    describe('compareString', () => {
        test('если ожидается строка и нормализованная исходная строка ей равна, возвращает `true`', () => {
            const result = compareString('Сохранить', 'Сохранить');

            expect(result).toBe(true);
        });

        test('если ожидается строка и нормализованная исходная строка ей не равна, возвращает `false`', () => {
            const result = compareString('Отмена', 'Сохранить');

            expect(result).toBe(false);
        });

        test('если ожидается регулярное выражение и нормализованная исходная строка ему соответствует, возвращает `true`', () => {
            const result = compareString('Заказ 42', /Заказ \d+/);

            expect(result).toBe(true);
        });

        test('если ожидается регулярное выражение и нормализованная исходная строка ему не соответствует, возвращает `false`', () => {
            const result = compareString('Заказ', /Заказ \d+/);

            expect(result).toBe(false);
        });

        test('перед сравнением нормализует исходную строку — обрезает пустые символы по краям и заменяет неразрывные пробелы на обычные', () => {
            const result = compareString(' основан в\u00A01982 ', 'основан в 1982');

            expect(result).toBe(true);
        });

        test('исходные значения `null` и `undefined` перед сравнением приводит к пустой строке', () => {
            expect(compareString(null, '')).toBe(true);
            expect(compareString(undefined, '')).toBe(true);
        });
    });

    describe('castElement', () => {
        test('если элемент относится к заданному типу, возвращает его, приведённого к этому типу', () => {
            const element = htmlToElement('<input value="hello" />');

            const result = castElement(HTMLInputElement, element);

            // тип элемента сужен до HTMLInputElement, поэтому доступно поле value
            expect(result.value).toBe('hello');
        });

        test('если элемент не относится к заданному типу, генерирует ошибку', () => {
            const element = htmlToElement('<div></div>');

            expect(() => castElement(HTMLInputElement, element)).toThrow(
                'element is HTMLDivElement but HTMLInputElement expected'
            );
        });
    });

    describe('ensure', () => {
        test('если проверяемое значение определено, возвращает его без изменений', () => {
            const result = ensure(123);

            expect(result).toBe(123);
        });

        test('значение `null` считается определённым и возвращается без изменений', () => {
            const result = ensure(null);

            expect(result).toBeNull();
        });

        test('если проверяемое значение равно `undefined`, генерирует ошибку', () => {
            expect(() => ensure(undefined)).toThrow('Required object is not defined');
        });

        test('если проверяемое значение равно `undefined` и задано сообщение об ошибке, использует это сообщение в генерируемой ошибке', () => {
            expect(() => ensure(undefined, 'example error message')).toThrow('example error message');
        });
    });

    describe('elementIsInTheDocument', () => {
        test('если элемент находится внутри документа, возвращает `true`', () => {
            const element = htmlToElement('<div></div>');
            document.body.appendChild(element);

            const result = elementIsInTheDocument(element);

            expect(result).toBe(true);
        });

        test('если элемент не находится внутри документа, возвращает `false`', () => {
            const element = htmlToElement('<div></div>');

            const result = elementIsInTheDocument(element);

            expect(result).toBe(false);
        });
    });
});
