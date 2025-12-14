import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/contexts/CurrencyContext";

export const LocationPermissionDialog = () => {
    const { hasPermission, setPermission } = useCurrency();

    // Don't show if permission is already determined (true or false)
    if (hasPermission !== null) return null;

    return (
        <AlertDialog open={hasPermission === null}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Use local currency?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Would you like us to detect your location to show prices in your local
                        currency?
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setPermission(false)}>
                        No, keep GBP (£)
                    </AlertDialogCancel>
                    <Button onClick={() => setPermission(true)}>
                        Yes, show my currency
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};
