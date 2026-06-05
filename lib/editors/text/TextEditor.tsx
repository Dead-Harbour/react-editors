import './styles/text-editor.scss';
import { Button } from '@dead-harbour/react-elements/buttons';
import { HTML_TextAreaProps } from '@dead-harbour/react-elements/types';
import { Icon } from '@dead-harbour/react-elements/decorations';
import { useEffect, useRef, useState } from 'react';
import { getClassName } from '@dead-harbour/shipshape/props';

const TIMEOUT_MS = 500;
const FADEOUT_MS = 1000;

export type TextEditorProps = HTML_TextAreaProps;

export function TextEditor(
    {
        className,
        ...props
    }: Readonly<TextEditorProps>
) {

    const [status, setStatus] = useState('');

    const ref = useRef(null as HTMLTextAreaElement | null);
    const statusRef = useRef(null as HTMLDivElement | null);
    const timeoutRef = useRef(null as NodeJS.Timeout | null);
    const fadeoutRef = useRef(null as NodeJS.Timeout | null);

    useEffect(() => {
        if (status) {
            if (timeoutRef.current)
                clearTimeout(timeoutRef.current);
            if (fadeoutRef.current)
                clearTimeout(fadeoutRef.current);
            if (statusRef.current)
                statusRef.current.classList.remove('fading');

            timeoutRef.current = setTimeout(() => {
                if (!statusRef.current)
                    return;

                statusRef.current.classList.add('fading');

                fadeoutRef.current = setTimeout(() => {
                    setStatus('');
                }, FADEOUT_MS);
            }, TIMEOUT_MS);
        }

        return () => {
            if (timeoutRef.current)
                clearTimeout(timeoutRef.current);
            if (fadeoutRef.current)
                clearTimeout(fadeoutRef.current);
        };
    }, [status]);

    return <div
        className={getClassName('input text-editor', className)}
    >
        <div
            className='editor'
        >
            <textarea
                className='f-main'
                ref={ref}
                placeholder='Begin typing...'
                {...props}
            />

            {
                status &&
                <div
                    className='status-overlay'
                    ref={statusRef}
                >
                    {status}
                </div>
            }
        </div>

        <div
            className='editor-controls f-body b-divider'
        >
            <Button
                className='f-primary'
                onClick={() => {
                    if (!ref.current)
                        return;

                    navigator.clipboard.writeText(ref.current.value);

                    setStatus('copied');
                }}
            >
                <Icon
                    icon='copy'
                />

                <span>
                    Copy
                </span>
            </Button>

            <Button
                className='f-primary'
                onClick={() => {
                    if (!ref.current)
                        return;

                    ref.current.value = '';

                    setStatus('cleared');
                }}
            >
                <Icon
                    icon='x-lg'
                />

                <span>
                    Clear
                </span>
            </Button>
        </div>
    </div>;
}