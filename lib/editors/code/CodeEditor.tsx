import './styles/code-editor.scss';
import './userWorkers';
import { Button } from '@dead-harbour/react-elements/buttons';
import { getClassName } from '@dead-harbour/shipshape/props';
import { HTML_DivProps } from '@dead-harbour/react-elements/types';
import { ReactNode, useEffect, useRef, useState } from 'react';
import * as monaco from 'monaco-editor';

const BORDER_SIZE = 2;
const DOUBLE = 2;

export interface CodeEditorProps extends HTML_DivProps {
    id: string
    heading?: ReactNode
}

export function CodeEditor(
    {
        id,
        className,
        heading,
        defaultValue,
        ...props
    }: Readonly<CodeEditorProps>
) {

    const [editor, setEditor] = useState<monaco.editor.IStandaloneCodeEditor | null>(null);
    const monacoRef = useRef(null as HTMLDivElement | null);

    useEffect(() => {
        if (monacoRef.current) {
            setEditor((prev) => {
                if (prev)
                    return prev;

                if (!monacoRef.current)
                    return null;

                return monaco.editor.create(monacoRef.current, {
                    value: defaultValue?.toString()
                });
            });
        }

        return () => editor?.dispose();
    }, [defaultValue, editor]);

    useEffect(() => {
        const resize = () => {
            if (!editor || !monacoRef.current)
                return;

            const rect = monacoRef.current.getBoundingClientRect();

            editor.layout({
                height: rect.height - BORDER_SIZE * DOUBLE,
                width: rect.width - BORDER_SIZE * DOUBLE
            });
        };

        globalThis.requestAnimationFrame(() => resize());

        window.addEventListener('resize', resize);

        return () => {
            window.removeEventListener('resize', resize);
        };
    }, [editor]);

    return <div
        id={id}
        className={getClassName('input code-editor', className)}
    >
        <div
            className='header'
        >
            {
                heading &&
                <div
                    className='heading'
                >
                    {heading}
                </div>
            }

            <Button
                className='f-trinary'
                onClick={() => {
                    const content = editor?.getModel()?.getValue();
                    if (!content)
                        return;

                    const fileName = typeof heading === 'string' || typeof heading === 'number'
                        ? `${heading}`
                        : 'download.md';
                    const file = new File([content], fileName);
                    const url = globalThis.URL.createObjectURL(file);
                    const a = document.createElement('a');

                    a.href = url;
                    a.download = file.name;

                    document.body.append(a);
                    a.click();
                    a.remove();
                }}
            >
                Download
            </Button>
        </div>

        <div
            className='editor-wrapper'
            ref={monacoRef}
            {...props}
        />
    </div>;
}