interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  confirmText : string;
  cancelText : string;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export const ConfirmationModal = ({onClose, onConfirm, title, cancelText, confirmText, isLoading = false} : ConfirmationModalProps) => {
    return (
       <div className="flex flex-col fixed inset-0 z-50  items-center justify-center bg-black/50 backdrop-blur-sm px-4 ">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md flex flex-col text-center border border-gray-100">
                <h3 className="text-[16px]">{title}</h3>
                <div className="flex gap-10 m-auto items-baseline">
                    <button
                    className="mt-5 p-2 rounded-[5px] bg-[#5B242A] text-white cursor-pointer hover:opacity-75 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    onClick={onConfirm}
                    disabled={isLoading}
                >
                    {isLoading && (
                        <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    )}
                    {confirmText}
                </button>
                <button
                    className="border-1 p-2 rounded-[5px] cursor-pointer hover:opacity-75 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={onClose}
                    disabled={isLoading}
                >
                    {cancelText}
                </button>
                </div>
            </div>
        </div>
    )
}