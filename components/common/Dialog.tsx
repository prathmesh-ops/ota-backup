import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import PropTypes from 'prop-types';
import { Button } from "@/components/ui/button"; // Ensure this path is correct

import { ReactNode } from 'react';

interface CommonDialogProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    description?: string;
    children?: ReactNode;
    showFooter?: boolean;
    footerButtons?: {
        label: string;
        onClick: () => void;
        variant?: string;
    }[];
}

const CommonDialog = ({ open, onClose, title, description, children, footerButtons = [], showFooter }: CommonDialogProps) => {
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent>
                {/* {/ Dialog Header /} */}
                <DialogHeader>
                    <DialogTitle
                        className={`text-2xl font-semibold pt-4 pb-0 px-4 ${showFooter ? 'text-left' : 'text-center'}`}
                    >
                        {title}
                    </DialogTitle>
                    {showFooter && <hr className="border-t border-gray-300" />}
                </DialogHeader>

                {/* {/ Dialog Body /} */}
                <div className="p-8 w-full">{children}</div>

                {/* {/ Dialog Footer /} */}
                {showFooter && footerButtons.length > 0 && (
                    <DialogFooter className="flex justify-end gap-2">
                        {footerButtons.map((button, index) => (
                            <Button
                                key={index}
                                onClick={button.onClick}
                                variant='destructive'
                            >
                                {button.label}
                            </Button>
                        ))}
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
};

CommonDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    title: PropTypes.string,
    description: PropTypes.string,
    children: PropTypes.node,
    footerButtons: PropTypes.arrayOf(
        PropTypes.shape({
            label: PropTypes.string.isRequired,
            onClick: PropTypes.func.isRequired,
            variant: PropTypes.string,
        })
    ),
    showFooter: PropTypes.bool,
};

CommonDialog.defaultProps = {
    title: 'Dialog Title',
    description: 'Dialog description goes here.',
    children: null,
    footerButtons: [],
    showFooter: true,
};

export default CommonDialog;
