import { waitForElement, waitForFragment } from './wait';
import { BaseFragment } from './BaseFragment';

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

/** Простой фрагмент для проверки создания фрагмента заданного типа. */
class ButtonFragment extends BaseFragment {}

beforeEach(() => {
    document.body.innerHTML = '';
});

describe('Ожидание появления элементов', () => {
    describe('waitForElement', () => {
        test('если элемент, соответствующий селектору, уже присутствует в контейнере, асинхронно возвращает этот элемент', async () => {
            const container = render('<span class="target">целевой элемент</span>');

            const result = await waitForElement('.target', container);

            expect(result.textContent).toBe('целевой элемент');
        });

        test('если элемент появляется в контейнере спустя некоторое время, дожидается его появления и асинхронно возвращает этот элемент', async () => {
            const container = render('');
            const timer = setTimeout(() => {
                container.innerHTML = '<span class="late">появился позже</span>';
            }, 50);

            const result = await waitForElement('.late', container);

            expect(result.textContent).toBe('появился позже');
            clearTimeout(timer);
        });

        test('если контейнер не задан, ищет элемент внутри `document.body`', async () => {
            render('<span class="target">целевой элемент</span>');

            const result = await waitForElement('.target');

            expect(result.textContent).toBe('целевой элемент');
        });

        test('если задан контейнер, ищет элемент внутри этого контейнера', async () => {
            const container = render('<span class="item">внутри контейнера</span>');
            render('<span class="item">снаружи</span>');

            const result = await waitForElement('.item', container);

            expect(result.textContent).toBe('внутри контейнера');
        });

        test('если элемент не появляется в течение заданного времени ожидания, генерирует ошибку', async () => {
            const container = render('');

            await expect(
                waitForElement('.missing', container, { timeout: 100 })
            ).rejects.toThrow('element not found: .missing');
        });

        test('учитывает переданные параметры ожидания (например, время ожидания и интервал проверки)', async () => {
            const container = render('');
            // элемент появится позже (300мс), чем истечёт заданный таймаут (100мс),
            // поэтому ожидание завершится ошибкой — значит, параметр timeout учтён
            const timer = setTimeout(() => {
                container.innerHTML = '<span class="late">появился позже</span>';
            }, 300);

            await expect(
                waitForElement('.late', container, { timeout: 100 })
            ).rejects.toThrow();

            clearTimeout(timer);
        });
    });

    describe('waitForFragment', () => {
        test('если элемент, соответствующий селектору, уже присутствует в контейнере, асинхронно возвращает фрагмент заданного типа, корневым элементом которого является найденный элемент', async () => {
            const container = render('<button class="btn">Сохранить</button>');

            const result = await waitForFragment(ButtonFragment, '.btn', container);

            expect(result).toBeInstanceOf(ButtonFragment);
            expect(result.text).toBe('Сохранить');
        });

        test('если элемент появляется в контейнере спустя некоторое время, дожидается его появления и асинхронно возвращает фрагмент заданного типа на основе найденного элемента', async () => {
            const container = render('');
            const timer = setTimeout(() => {
                container.innerHTML = '<button class="btn">Сохранить</button>';
            }, 50);

            const result = await waitForFragment(ButtonFragment, '.btn', container);

            expect(result).toBeInstanceOf(ButtonFragment);
            expect(result.text).toBe('Сохранить');
            clearTimeout(timer);
        });

        test('если контейнер не задан, ищет элемент внутри `document.body`', async () => {
            render('<button class="btn">Сохранить</button>');

            const result = await waitForFragment(ButtonFragment, '.btn');

            expect(result.text).toBe('Сохранить');
        });

        test('если задан контейнер, ищет элемент внутри этого контейнера', async () => {
            const container = render('<button class="btn">внутри контейнера</button>');
            render('<button class="btn">снаружи</button>');

            const result = await waitForFragment(ButtonFragment, '.btn', container);

            expect(result.text).toBe('внутри контейнера');
        });

        test('если элемент не появляется в течение заданного времени ожидания, генерирует ошибку', async () => {
            const container = render('');

            await expect(
                waitForFragment(ButtonFragment, '.missing', container, { timeout: 100 })
            ).rejects.toThrow('element not found: .missing');
        });

        test('учитывает переданные параметры ожидания (например, время ожидания и интервал проверки)', async () => {
            const container = render('');
            // элемент появится позже (300мс), чем истечёт заданный таймаут (100мс),
            // поэтому ожидание завершится ошибкой — значит, параметр timeout учтён
            const timer = setTimeout(() => {
                container.innerHTML = '<button class="btn">Сохранить</button>';
            }, 300);

            await expect(
                waitForFragment(ButtonFragment, '.btn', container, { timeout: 100 })
            ).rejects.toThrow();

            clearTimeout(timer);
        });
    });
});
