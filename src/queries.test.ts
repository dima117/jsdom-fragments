import {
    getAllElements,
    getElement,
    getElementGlobally,
    getTypedElement,
    findElement,
    findElementGlobally,
    findTypedElement,
} from './queries';

/**
 * Создаёт контейнер с заданной разметкой и добавляет его в `document.body`.
 * Возвращает созданный контейнер, внутри которого выполняются проверки.
 */
const render = (html: string): HTMLElement => {
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);
    return container;
};

beforeEach(() => {
    document.body.innerHTML = '';
});

describe('Поиск элементов на странице', () => {
    describe('getAllElements', () => {
        test('возвращает массив всех элементов внутри контейнера, соответствующих заданному селектору', () => {
            const container = render(`
                <span class="item">1</span>
                <span class="item">2</span>
                <span class="item">3</span>
            `);

            const result = getAllElements('.item', container);

            expect(result.map((el) => el.textContent)).toEqual(['1', '2', '3']);
        });

        test('если внутри контейнера нет элементов, соответствующих селектору, возвращает пустой массив', () => {
            const container = render('<span class="item">1</span>');

            const result = getAllElements('.missing', container);

            expect(result).toEqual([]);
        });

        test('ищет элементы только внутри заданного контейнера и не учитывает элементы за его пределами', () => {
            render('<span class="item">снаружи</span>');
            const container = render('<span class="item">внутри</span>');

            const result = getAllElements('.item', container);

            expect(result.map((el) => el.textContent)).toEqual(['внутри']);
        });
    });

    describe('getElement', () => {
        test('если внутри контейнера найден элемент, соответствующий селектору, возвращает этот элемент', () => {
            const container = render('<button class="submit">отправить форму</button>');

            const result = getElement('.submit', container);

            expect(result.textContent).toBe('отправить форму');
        });

        test('если соответствующих селектору элементов несколько, возвращает первый из них', () => {
            const container = render(`
                <span class="item">первый</span>
                <span class="item">второй</span>
            `);

            const result = getElement('.item', container);

            expect(result.textContent).toBe('первый');
        });

        test('если внутри контейнера нет элемента, соответствующего селектору, генерирует ошибку', () => {
            const container = render('<span class="item">1</span>');

            expect(() => getElement('.missing', container)).toThrow('element not found: .missing');
        });

        test('ищет элемент только внутри заданного контейнера', () => {
            render('<span class="outside">снаружи</span>');
            const container = render('<span class="inside">внутри</span>');

            expect(() => getElement('.outside', container)).toThrow('element not found: .outside');
        });
    });

    describe('getElementGlobally', () => {
        test('ищет элемент внутри `document.body` и возвращает найденный элемент', () => {
            render('<span class="target">целевой элемент</span>');

            const result = getElementGlobally('.target');

            expect(result.textContent).toBe('целевой элемент');
        });

        test('если на странице нет элемента, соответствующего селектору, генерирует ошибку', () => {
            render('<span class="item">1</span>');

            expect(() => getElementGlobally('.missing')).toThrow('element not found: .missing');
        });
    });

    describe('getTypedElement', () => {
        test('если найден элемент, соответствующий селектору, и он относится к заданному типу, возвращает этот элемент, приведённый к заданному типу', () => {
            const container = render('<input class="field" value="hello" />');

            const result = getTypedElement(HTMLInputElement, '.field', container);

            // тип элемента сужен до HTMLInputElement, поэтому доступно поле value
            expect(result.value).toBe('hello');
        });

        test('если внутри контейнера нет элемента, соответствующего селектору, генерирует ошибку', () => {
            const container = render('<input class="field" />');

            expect(() => getTypedElement(HTMLInputElement, '.missing', container)).toThrow(
                'element not found: .missing'
            );
        });

        test('если найденный элемент не относится к заданному типу, генерирует ошибку', () => {
            const container = render('<div class="field">не input</div>');

            expect(() => getTypedElement(HTMLInputElement, '.field', container)).toThrow(
                'element is HTMLDivElement but HTMLInputElement expected'
            );
        });
    });

    describe('findElement', () => {
        test('если внутри контейнера найден элемент, соответствующий селектору, возвращает первый такой элемент', () => {
            const container = render(`
                <span class="item">первый</span>
                <span class="item">второй</span>
            `);

            const result = findElement('.item', container);

            expect(result?.textContent).toBe('первый');
        });

        test('если внутри контейнера нет элемента, соответствующего селектору, возвращает `undefined`', () => {
            const container = render('<span class="item">1</span>');

            const result = findElement('.missing', container);

            expect(result).toBeUndefined();
        });

        test('если задан фильтр по тексту в виде строки, возвращает первый элемент, нормализованный текст которого равен заданному', () => {
            const container = render(`
                <button class="btn">Отмена</button>
                <button class="btn"> Сохранить </button>
                <button class="btn">Сохранить</button>
            `);

            const result = findElement('.btn', container, 'Сохранить');

            // текст нормализуется перед сравнением: обрезаются пробелы, &nbsp; → пробел
            expect(result?.textContent).toBe(' Сохранить ');
        });

        test('если задан фильтр по тексту в виде регулярного выражения, возвращает первый элемент, нормализованный текст которого соответствует выражению', () => {
            const container = render(`
                <span class="row">Заказ A</span>
                <span class="row">Заказ 42</span>
                <span class="row">Заказ B</span>
            `);

            const result = findElement('.row', container, /Заказ \d+/);

            expect(result?.textContent).toBe('Заказ 42');
        });

        test('если задан фильтр по тексту и ни один из найденных элементов ему не соответствует, возвращает `undefined`', () => {
            const container = render(`
                <button class="btn">Отмена</button>
                <button class="btn">Сохранить</button>
            `);

            const result = findElement('.btn', container, 'Удалить');

            expect(result).toBeUndefined();
        });

        test('ищет элемент только внутри заданного контейнера', () => {
            render('<span class="item">снаружи</span>');
            const container = render('<span class="other">внутри</span>');

            const result = findElement('.item', container);

            expect(result).toBeUndefined();
        });
    });

    describe('findElementGlobally', () => {
        test('ищет элемент внутри `document.body` и возвращает первый найденный элемент', () => {
            render(`
                <span class="item">первый</span>
                <span class="item">второй</span>
            `);

            const result = findElementGlobally('.item');

            expect(result?.textContent).toBe('первый');
        });

        test('если на странице нет элемента, соответствующего селектору, возвращает `undefined`', () => {
            render('<span class="item">1</span>');

            const result = findElementGlobally('.missing');

            expect(result).toBeUndefined();
        });

        test('если задан фильтр по тексту, возвращает первый элемент, нормализованный текст которого соответствует заданному значению', () => {
            render(`
                <button class="btn">Отмена</button>
                <button class="btn">Сохранить</button>
            `);

            const result = findElementGlobally('.btn', 'Сохранить');

            expect(result?.textContent).toBe('Сохранить');
        });
    });

    describe('findTypedElement', () => {
        test('если найден элемент, соответствующий селектору, и он относится к заданному типу, возвращает этот элемент, приведённый к заданному типу', () => {
            const container = render('<input class="field" value="hello" />');

            const result = findTypedElement(HTMLInputElement, '.field', container);

            // тип элемента сужен до HTMLInputElement, поэтому доступно поле value
            expect(result?.value).toBe('hello');
        });

        test('если внутри контейнера нет элемента, соответствующего селектору, возвращает `undefined`', () => {
            const container = render('<input class="field" />');

            const result = findTypedElement(HTMLInputElement, '.missing', container);

            expect(result).toBeUndefined();
        });

        test('если найденный элемент не относится к заданному типу, генерирует ошибку', () => {
            const container = render('<div class="field">не input</div>');

            expect(() => findTypedElement(HTMLInputElement, '.field', container)).toThrow(
                'element is HTMLDivElement but HTMLInputElement expected'
            );
        });
    });
});
